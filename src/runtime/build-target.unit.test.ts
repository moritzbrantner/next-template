import { afterEach, describe, expect, it, vi } from 'vitest';

import { resetEnvForTests } from '@/src/config/env';

async function loadBuildTarget(env: Record<string, string | undefined>) {
  for (const [key, value] of Object.entries(env)) {
    vi.stubEnv(key, value);
  }

  resetEnvForTests();
  vi.resetModules();

  return import('@/src/runtime/build-target');
}

describe('public base path', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    resetEnvForTests();
    vi.resetModules();
  });

  it('is the GitHub Pages base path in a GitHub Pages build', async () => {
    const { publicBasePath } = await loadBuildTarget({
      NEXT_DEPLOY_TARGET: 'gh-pages',
      GITHUB_PAGES_BASE_PATH: '/next-template',
    });

    expect(publicBasePath).toBe('/next-template/');
  });

  it('is the root in a GitHub Pages build without a base path', async () => {
    const { publicBasePath } = await loadBuildTarget({
      NEXT_DEPLOY_TARGET: 'gh-pages',
      GITHUB_PAGES_BASE_PATH: '',
    });

    expect(publicBasePath).toBe('/');
  });

  it('is the root in other builds, where Next.js sets no base path', async () => {
    const { publicBasePath } = await loadBuildTarget({
      NEXT_DEPLOY_TARGET: undefined,
      GITHUB_PAGES_BASE_PATH: '/next-template',
    });

    expect(publicBasePath).toBe('/');
  });
});
