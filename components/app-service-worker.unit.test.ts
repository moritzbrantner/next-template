import { readFileSync } from 'node:fs';
import path from 'node:path';
import { runInNewContext } from 'node:vm';

import { describe, expect, it, vi } from 'vitest';

const workerSource = readFileSync(
  path.join(process.cwd(), 'public/sw.js'),
  'utf8',
);
const origin = 'https://example.github.io';

type WorkerEvent = Record<string, unknown>;

// Runs `public/sw.js` as the worker registered with this scope.
function startWorker(scopePath: string, cacheNames: string[] = []) {
  const listeners = new Map<string, (event: WorkerEvent) => void>();
  const cacheStorage = new Map<string, Map<string, Response>>(
    cacheNames.map((name) => [name, new Map()]),
  );
  const fetch = vi.fn<(input: unknown) => Promise<Response>>();
  const pending: Promise<unknown>[] = [];

  runInNewContext(workerSource, {
    URL,
    Response,
    fetch,
    caches: {
      keys: async () => [...cacheStorage.keys()],
      delete: async (name: string) => cacheStorage.delete(name),
      open: async (name: string) => {
        const entries = cacheStorage.get(name) ?? new Map<string, Response>();
        cacheStorage.set(name, entries);

        return {
          match: async (key: string) => entries.get(key)?.clone(),
          put: async (key: string, response: Response) => {
            entries.set(key, response);
          },
        };
      },
    },
    self: {
      registration: { scope: `${origin}${scopePath}` },
      location: { origin },
      clients: { claim: async () => undefined },
      skipWaiting: async () => undefined,
      addEventListener: (
        type: string,
        listener: (event: WorkerEvent) => void,
      ) => {
        listeners.set(type, listener);
      },
    },
  });

  async function dispatch(type: string, event: WorkerEvent = {}) {
    listeners.get(type)?.({
      ...event,
      waitUntil: (work: Promise<unknown>) => pending.push(work),
    });
    await Promise.all(pending.splice(0));
  }

  async function navigate(pathname: string) {
    let response: Promise<Response> | undefined;

    await dispatch('fetch', {
      request: { method: 'GET', mode: 'navigate', url: `${origin}${pathname}` },
      respondWith: (work: Promise<Response>) => {
        response = work;
      },
    });

    return response;
  }

  return {
    cacheNames: () => [...cacheStorage.keys()],
    dispatch,
    fetch,
    navigate,
  };
}

describe('service worker', () => {
  it('serves the blog editor at the root of the origin', async () => {
    const worker = startWorker('/');
    worker.fetch.mockResolvedValue(new Response('editor'));

    expect(await worker.navigate('/en/profile/blog')).toBeDefined();
    expect(await worker.navigate('/en/profile')).toBeUndefined();
  });

  it('finds the blog editor below its scope when the app has a base path', async () => {
    const worker = startWorker('/next-template/');
    worker.fetch.mockResolvedValue(new Response('editor'));

    expect(
      await worker.navigate('/next-template/en/profile/blog/'),
    ).toBeDefined();
    expect(await worker.navigate('/next-template/en/')).toBeUndefined();
    expect(await worker.navigate('/en/profile/blog')).toBeUndefined();
  });

  it('serves the editor offline after the page asked to cache it', async () => {
    const worker = startWorker('/next-template/');
    const editorUrl = `${origin}/next-template/en/profile/blog/`;
    worker.fetch.mockResolvedValueOnce(new Response('editor'));

    await worker.dispatch('message', {
      data: { type: 'CACHE_BLOG_EDITOR_ROUTE', url: editorUrl },
    });
    worker.fetch.mockRejectedValue(new TypeError('offline'));
    const response = await worker.navigate('/next-template/en/profile/blog/');

    expect(worker.fetch).toHaveBeenNthCalledWith(1, editorUrl, {
      cache: 'reload',
    });
    expect(await (await response)?.text()).toBe('editor');
  });

  it('deletes its own outdated caches and leaves those of other sites', async () => {
    const worker = startWorker('/next-template/', [
      'next-template:/next-template/:static-v0',
      'next-template:/next-template/:static-v1',
      'next-template:/other-app/:static-v0',
      'another-site-v1',
    ]);

    await worker.dispatch('activate');

    expect(worker.cacheNames()).toEqual([
      'next-template:/next-template/:static-v1',
      'next-template:/other-app/:static-v0',
      'another-site-v1',
    ]);
  });
});
