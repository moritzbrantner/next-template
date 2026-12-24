import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const warn = vi.fn();

vi.mock('@/src/observability/logger', () => ({
  getLogger: () => ({ warn }),
}));

async function loadModule() {
  return import('@/src/site-config/database-read-fallback');
}

const unavailable = () =>
  Promise.reject(
    new Error('query failed', { cause: { code: 'ECONNREFUSED' } }),
  );

describe('readWithDatabaseFallback', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.stubEnv('npm_lifecycle_event', 'test');
    vi.stubEnv('NEXT_PHASE', '');
    warn.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('returns the value that was read', async () => {
    const { readWithDatabaseFallback } = await loadModule();

    await expect(
      readWithDatabaseFallback('list', async () => ['row'], []),
    ).resolves.toEqual(['row']);
  });

  it('skips the database for a minute after an outage and then reads again', async () => {
    const { readWithDatabaseFallback } = await loadModule();
    const read = vi.fn(async () => 'stored');

    await expect(
      readWithDatabaseFallback('first', unavailable, 'default'),
    ).resolves.toBe('default');
    await expect(
      readWithDatabaseFallback('second', read, 'default'),
    ).resolves.toBe('default');
    expect(read).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(60_000);

    await expect(
      readWithDatabaseFallback('second', read, 'default'),
    ).resolves.toBe('stored');
  });

  it('throws errors that do not mean the database is unavailable', async () => {
    const { readWithDatabaseFallback } = await loadModule();
    const read = vi.fn(async () => 'stored');

    await expect(
      readWithDatabaseFallback(
        'broken',
        () => Promise.reject(new Error('syntax error')),
        'default',
      ),
    ).rejects.toThrow('syntax error');
    await expect(
      readWithDatabaseFallback('next', read, 'default'),
    ).resolves.toBe('stored');
  });
});
