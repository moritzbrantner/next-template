export function normalizePublicBasePath(value: string | undefined): string {
  if (!value || value === '/') {
    return '/';
  }

  return `/${value.replace(/^\/+|\/+$/g, '')}/`;
}

export function normalizeRouterBasePath(value: string | undefined): string {
  const publicBasePath = normalizePublicBasePath(value);

  return publicBasePath === '/' ? '/' : publicBasePath.slice(0, -1);
}

/** The script URL and scope of the service worker in `public/sw.js`. */
export function serviceWorkerRegistration(basePath: string | undefined): {
  scriptUrl: string;
  scope: string;
} {
  const scope = normalizePublicBasePath(basePath);

  return { scriptUrl: `${scope}sw.js`, scope };
}
