import { describe, expect, it } from 'vitest';

import {
  normalizePublicBasePath,
  normalizeRouterBasePath,
  serviceWorkerRegistration,
} from '@/src/runtime/base-path';

describe('base path normalization', () => {
  it('normalizes the public base path for asset URLs', () => {
    expect(normalizePublicBasePath(undefined)).toBe('/');
    expect(normalizePublicBasePath('/')).toBe('/');
    expect(normalizePublicBasePath('next-template')).toBe('/next-template/');
    expect(normalizePublicBasePath('/next-template/')).toBe('/next-template/');
  });

  it('normalizes the router base path for route URLs', () => {
    expect(normalizeRouterBasePath(undefined)).toBe('/');
    expect(normalizeRouterBasePath('/')).toBe('/');
    expect(normalizeRouterBasePath('next-template')).toBe('/next-template');
    expect(normalizeRouterBasePath('/next-template/')).toBe('/next-template');
  });

  it('registers the service worker at the root without a base path', () => {
    const atRoot = { scriptUrl: '/sw.js', scope: '/' };

    expect(serviceWorkerRegistration(undefined)).toEqual(atRoot);
    expect(serviceWorkerRegistration('/')).toEqual(atRoot);
  });

  it('registers the service worker under the base path, which is its scope', () => {
    const underBasePath = {
      scriptUrl: '/next-template/sw.js',
      scope: '/next-template/',
    };

    expect(serviceWorkerRegistration('/next-template')).toEqual(underBasePath);
    expect(serviceWorkerRegistration('/next-template/')).toEqual(underBasePath);
    expect(serviceWorkerRegistration('next-template')).toEqual(underBasePath);
  });
});
