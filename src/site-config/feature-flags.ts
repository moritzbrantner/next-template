import { revalidateTag } from 'next/cache';

import { getDb } from '@/src/db/client';
import { featureFlags } from '@/src/db/schema';
import {
  featureFlagKeys,
  type FeatureFlagKey,
} from '@/src/site-config/contracts';

import { SITE_CONFIG_TAG } from './cache';
import { readWithDatabaseFallback } from './database-read-fallback';
import { resolveFeatureFlag } from './defaults';
import { invalidateSiteConfigCache } from './public-config';

type FeatureFlagRows = Awaited<
  ReturnType<ReturnType<typeof getDb>['query']['featureFlags']['findMany']>
>;

export async function listFeatureFlags() {
  const rows = await readWithDatabaseFallback<FeatureFlagRows>(
    'listFeatureFlags',
    () =>
      getDb().query.featureFlags.findMany({
        orderBy: (table, { asc }) => [asc(table.key)],
      }),
    [],
  );

  return featureFlagKeys.map((key) => {
    const row = rows.find((candidate) => candidate.key === key);

    return {
      key,
      enabled: resolveFeatureFlag(key, row),
      description: row?.description ?? null,
    };
  });
}

export async function upsertFeatureFlag(
  key: FeatureFlagKey,
  enabled: boolean,
  description?: string,
) {
  await getDb()
    .insert(featureFlags)
    .values({
      key,
      enabled: enabled ? 1 : 0,
      description: description?.trim() || null,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: featureFlags.key,
      set: {
        enabled: enabled ? 1 : 0,
        description: description?.trim() || null,
        updatedAt: new Date(),
      },
    });

  invalidateSiteConfigCache();
  revalidateTag(SITE_CONFIG_TAG, 'max');
}
