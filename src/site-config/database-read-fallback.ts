import { closeSync, mkdirSync, openSync } from 'node:fs';
import path from 'node:path';

import { getLogger } from '@/src/observability/logger';

import { CACHE_TTL_MS } from './cache';

let databaseReadFallbackExpiresAt = 0;

const databaseReadFallbackLoggedAtByOperation = new Map<string, number>();

const databaseReadFallbackErrorCodes = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ENOTFOUND',
  'ETIMEDOUT',
  '3D000',
  '42P01',
]);

function hasActiveDatabaseReadFallback() {
  return databaseReadFallbackExpiresAt > Date.now();
}

export function shouldUseDatabaseReadFallback(error: unknown): boolean {
  const visited = new Set<unknown>();
  let current = error;

  while (current && typeof current === 'object' && !visited.has(current)) {
    visited.add(current);

    const code =
      'code' in current && typeof current.code === 'string'
        ? current.code
        : undefined;
    const message =
      'message' in current && typeof current.message === 'string'
        ? current.message
        : undefined;

    if (code && databaseReadFallbackErrorCodes.has(code)) {
      return true;
    }

    if (message === 'DATABASE_URL is not set') {
      return true;
    }

    current = 'cause' in current ? current.cause : undefined;
  }

  return false;
}

function logReadFallback(error: unknown, operation: string) {
  getLogger({ subsystem: 'site-config', operation }).warn(
    { err: error },
    'Using default site configuration data because the database is unavailable',
  );
}

function isProductionBuild() {
  return (
    process.env.npm_lifecycle_event === 'build' ||
    process.env.NEXT_PHASE === 'phase-production-build'
  );
}

function shouldLogBuildReadFallback(operation: string) {
  if (!isProductionBuild()) {
    return true;
  }

  try {
    const markerDirectory = path.join(
      process.cwd(),
      '.next',
      'cache',
      'site-config-fallback-logs',
    );
    mkdirSync(markerDirectory, { recursive: true });
    const markerFile = path.join(markerDirectory, `${operation}.log`);
    const fileDescriptor = openSync(markerFile, 'wx');
    closeSync(fileDescriptor);
    return true;
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === 'EEXIST'
    ) {
      return false;
    }

    return true;
  }
}

function activateDatabaseReadFallback(error: unknown, operation: string) {
  const now = Date.now();

  databaseReadFallbackExpiresAt = now + CACHE_TTL_MS;

  if (
    now - (databaseReadFallbackLoggedAtByOperation.get(operation) ?? 0) >=
    CACHE_TTL_MS
  ) {
    databaseReadFallbackLoggedAtByOperation.set(operation, now);

    if (shouldLogBuildReadFallback(operation)) {
      logReadFallback(error, operation);
    }
  }
}

/**
 * Runs a read and answers with `fallback` while the database is unavailable.
 * After an outage is seen, reads skip the database until the cache time is over.
 * Errors that do not mean "unavailable" are thrown.
 */
export async function readWithDatabaseFallback<T>(
  operation: string,
  read: () => Promise<T>,
  fallback: T,
): Promise<T> {
  if (hasActiveDatabaseReadFallback()) {
    return fallback;
  }

  try {
    return await read();
  } catch (error) {
    if (!shouldUseDatabaseReadFallback(error)) {
      throw error;
    }

    activateDatabaseReadFallback(error, operation);
    return fallback;
  }
}
