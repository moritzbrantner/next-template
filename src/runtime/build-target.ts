import { getEnv } from '@/src/config/env';
import { normalizePublicBasePath } from '@/src/runtime/base-path';

const env = getEnv();

export const isGithubPagesBuild = env.deploymentTarget === 'gh-pages';

/**
 * The path the app is served under, with a trailing slash: `/`, or
 * `/<repository>/` in a GitHub Pages build. `next.config.ts` sets `basePath`
 * from the same variable.
 */
export const publicBasePath = normalizePublicBasePath(
  isGithubPagesBuild ? env.githubPagesBasePath : undefined,
);
