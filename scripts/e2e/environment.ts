import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  getComposeDatabaseUrl,
  getComposePostgresPort,
} from '@/src/testing/environment';

const PROJECT_PROFILE_IMAGE_STORAGE_PLACEHOLDERS: Record<string, string> = {
  PROFILE_IMAGE_STORAGE_ENDPOINT: 'https://example.r2.cloudflarestorage.com',
  PROFILE_IMAGE_STORAGE_ACCESS_KEY_ID: 'replace-me',
  PROFILE_IMAGE_STORAGE_SECRET_ACCESS_KEY: 'replace-me',
  PROFILE_IMAGE_PUBLIC_BASE_URL: 'https://cdn.example.com/profile-images',
  PROFILE_IMAGE_STORAGE_FORCE_PATH_STYLE: 'false',
  PROFILE_IMAGE_STORAGE_REGION: 'auto',
};
const APP_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);

let cachedExampleEnvironment: Record<string, string> | null = null;
let cachedE2EExampleEnvironment: Record<string, string> | null = null;
let cachedProjectEnvironment: Record<string, string> | null = null;

function parseEnvFile(contents: string) {
  const environment: Record<string, string> = {};

  for (const line of contents.split(/\r?\n/u)) {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith('#')) {
      continue;
    }

    const match = trimmedLine.match(
      /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/u,
    );

    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    let value = rawValue.trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/u, '');
    }

    environment[key] = value;
  }

  return environment;
}

function loadExampleEnvironment(filename: '.env.example' | '.env.e2e.example') {
  const cache =
    filename === '.env.example'
      ? cachedExampleEnvironment
      : cachedE2EExampleEnvironment;

  if (cache) {
    return cache;
  }

  const examplePath = path.join(APP_ROOT, filename);
  const environment = parseEnvFile(readFileSync(examplePath, 'utf8'));

  if (filename === '.env.example') {
    cachedExampleEnvironment = environment;
  } else {
    cachedE2EExampleEnvironment = environment;
  }

  return environment;
}

function loadProjectEnvironment() {
  if (cachedProjectEnvironment) {
    return cachedProjectEnvironment;
  }

  const envPath = path.join(APP_ROOT, '.env');

  try {
    cachedProjectEnvironment = parseEnvFile(readFileSync(envPath, 'utf8'));
  } catch {
    cachedProjectEnvironment = {};
  }

  return cachedProjectEnvironment;
}

function requireValue(key: string, value: string | undefined) {
  if (value === undefined) {
    throw new Error(`${key} is missing in .env.e2e.example.`);
  }

  return value;
}

function getEnvironmentValue(
  key: string,
  exampleEnvironment: Record<string, string>,
) {
  return requireValue(key, process.env[key] ?? exampleEnvironment[key]);
}

function getE2EEnvironmentValue(
  key: string,
  e2eExampleEnvironment: Record<string, string>,
  exampleEnvironment: Record<string, string>,
) {
  const processValue = process.env[key];
  const projectEnvironmentValue = loadProjectEnvironment()[key];
  const isStoragePlaceholder =
    processValue !== undefined &&
    isProjectProfileImageStoragePlaceholder(key, processValue);

  if (
    processValue !== undefined &&
    !isStoragePlaceholder &&
    (isProjectProfileImageStorageKey(key) ||
      processValue !== projectEnvironmentValue)
  ) {
    return processValue;
  }

  return requireValue(
    key,
    e2eExampleEnvironment[key] ?? processValue ?? exampleEnvironment[key],
  );
}

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/u, '');
}

function isProjectProfileImageStorageKey(key: string) {
  return key in PROJECT_PROFILE_IMAGE_STORAGE_PLACEHOLDERS;
}

function isProjectProfileImageStoragePlaceholder(key: string, value: string) {
  const expectedValue = PROJECT_PROFILE_IMAGE_STORAGE_PLACEHOLDERS[key];

  if (!expectedValue || !hasProjectProfileImageStoragePlaceholderSignal()) {
    return false;
  }

  if (
    key === 'PROFILE_IMAGE_STORAGE_ENDPOINT' ||
    key === 'PROFILE_IMAGE_PUBLIC_BASE_URL'
  ) {
    return trimTrailingSlash(value) === trimTrailingSlash(expectedValue);
  }

  return value === expectedValue;
}

function hasProjectProfileImageStoragePlaceholderSignal() {
  return [
    'PROFILE_IMAGE_STORAGE_ENDPOINT',
    'PROFILE_IMAGE_STORAGE_ACCESS_KEY_ID',
    'PROFILE_IMAGE_STORAGE_SECRET_ACCESS_KEY',
    'PROFILE_IMAGE_PUBLIC_BASE_URL',
  ].some((key) => {
    const value = process.env[key];
    const expectedValue = PROJECT_PROFILE_IMAGE_STORAGE_PLACEHOLDERS[key];

    if (value === undefined || expectedValue === undefined) {
      return false;
    }

    if (
      key === 'PROFILE_IMAGE_STORAGE_ENDPOINT' ||
      key === 'PROFILE_IMAGE_PUBLIC_BASE_URL'
    ) {
      return trimTrailingSlash(value) === trimTrailingSlash(expectedValue);
    }

    return value === expectedValue;
  });
}

export function getE2EBaseURL() {
  return getEnvironmentValue('E2E_BASE_URL', {
    E2E_BASE_URL: loadExampleEnvironment('.env.e2e.example').SITE_URL,
  });
}

export function createE2EEnvironment(baseURL = getE2EBaseURL()) {
  const exampleEnvironment = loadExampleEnvironment('.env.example');
  const e2eExampleEnvironment = loadExampleEnvironment('.env.e2e.example');
  const e2eValue = (key: string) =>
    getE2EEnvironmentValue(key, e2eExampleEnvironment, exampleEnvironment);

  return {
    ...exampleEnvironment,
    ...process.env,
    E2E_BASE_URL: baseURL,
    DATABASE_URL: process.env.DATABASE_URL ?? getComposeDatabaseUrl(),
    AUTH_SECRET: getEnvironmentValue('AUTH_SECRET', exampleEnvironment),
    SITE_URL: baseURL,
    AUTH_URL: baseURL,
    NEXTAUTH_URL: baseURL,
    EMAIL_PROVIDER: 'smtp',
    EMAIL_FROM: e2eValue('EMAIL_FROM'),
    MAILPIT_BASE_URL: e2eValue('MAILPIT_BASE_URL'),
    SMTP_HOST: e2eValue('SMTP_HOST'),
    SMTP_PORT: e2eValue('SMTP_PORT'),
    SMTP_USER: e2eValue('SMTP_USER'),
    SMTP_PASSWORD: e2eValue('SMTP_PASSWORD'),
    SMTP_SECURE: e2eValue('SMTP_SECURE'),
    INTERNAL_CRON_SECRET: e2eValue('INTERNAL_CRON_SECRET'),
    POSTGRES_PORT: getComposePostgresPort(),
    S3_API_PORT: e2eValue('S3_API_PORT'),
    S3_CONSOLE_PORT: e2eValue('S3_CONSOLE_PORT'),
    S3_ROOT_USER: e2eValue('S3_ROOT_USER'),
    S3_ROOT_PASSWORD: e2eValue('S3_ROOT_PASSWORD'),
    S3_BUCKET: getEnvironmentValue('S3_BUCKET', e2eExampleEnvironment),
    PROFILE_IMAGE_STORAGE_BUCKET: e2eValue('PROFILE_IMAGE_STORAGE_BUCKET'),
    PROFILE_IMAGE_STORAGE_REGION: e2eValue('PROFILE_IMAGE_STORAGE_REGION'),
    PROFILE_IMAGE_STORAGE_ENDPOINT: e2eValue('PROFILE_IMAGE_STORAGE_ENDPOINT'),
    PROFILE_IMAGE_STORAGE_ACCESS_KEY_ID: e2eValue(
      'PROFILE_IMAGE_STORAGE_ACCESS_KEY_ID',
    ),
    PROFILE_IMAGE_STORAGE_SECRET_ACCESS_KEY: e2eValue(
      'PROFILE_IMAGE_STORAGE_SECRET_ACCESS_KEY',
    ),
    PROFILE_IMAGE_PUBLIC_BASE_URL: e2eValue('PROFILE_IMAGE_PUBLIC_BASE_URL'),
    PROFILE_IMAGE_STORAGE_FORCE_PATH_STYLE: e2eValue(
      'PROFILE_IMAGE_STORAGE_FORCE_PATH_STYLE',
    ),
  };
}

export function applyE2EEnvironment(baseURL = getE2EBaseURL()) {
  Object.assign(process.env, createE2EEnvironment(baseURL));
}
