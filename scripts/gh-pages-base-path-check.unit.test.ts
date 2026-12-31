import { describe, expect, it } from 'vitest';

import { findPathsOutsideBasePath } from './gh-pages-base-path-check';

// As Next.js writes the props of a client component into an exported page.
function pageRegistering(scriptUrl: string, scope: string) {
  return `<script>self.__next_f.push([1,"5:[\\"$\\",\\"$L1e\\",null,{\\"scriptUrl\\":\\"${scriptUrl}\\",\\"scope\\":\\"${scope}\\"}]\\n"])</script>`;
}

const exportedFiles = (relativePath: string) => relativePath === 'sw.js';

describe('GitHub Pages base path check', () => {
  it('accepts a worker and a manifest under the base path', () => {
    expect(
      findPathsOutsideBasePath({
        publicBasePath: '/next-template/',
        html: pageRegistering('/next-template/sw.js', '/next-template/'),
        manifest: { start_url: '/next-template/', scope: '/next-template/' },
        hasFile: exportedFiles,
      }),
    ).toEqual([]);
  });

  it('accepts root paths when there is no base path', () => {
    expect(
      findPathsOutsideBasePath({
        publicBasePath: '/',
        html: pageRegistering('/sw.js', '/'),
        manifest: { start_url: '/', scope: '/' },
        hasFile: exportedFiles,
      }),
    ).toEqual([]);
  });

  it('rejects a worker and a manifest at the root of the origin', () => {
    expect(
      findPathsOutsideBasePath({
        publicBasePath: '/next-template/',
        html: pageRegistering('/sw.js', '/'),
        manifest: { start_url: '/' },
        hasFile: exportedFiles,
      }),
    ).toEqual([
      'service worker scope is /, expected /next-template/',
      'service worker script /sw.js is outside /next-template/',
      'manifest start_url is /, expected a path under /next-template/',
      'manifest scope is missing, expected a path under /next-template/',
    ]);
  });

  it('rejects a worker script the export does not contain', () => {
    expect(
      findPathsOutsideBasePath({
        publicBasePath: '/next-template/',
        html: pageRegistering('/next-template/worker.js', '/next-template/'),
        manifest: { start_url: '/next-template/', scope: '/next-template/' },
        hasFile: exportedFiles,
      }),
    ).toEqual([
      'service worker script /next-template/worker.js is not in the export',
    ]);
  });

  it('rejects a page whose registration it cannot read', () => {
    expect(
      findPathsOutsideBasePath({
        publicBasePath: '/next-template/',
        html: '<html></html>',
        manifest: { start_url: '/next-template/', scope: '/next-template/' },
        hasFile: exportedFiles,
      }),
    ).toHaveLength(1);
  });
});
