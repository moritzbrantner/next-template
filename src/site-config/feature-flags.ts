import { revalidateTag } from 'next/cache';

import { getDb } from '@/src/db/client';
import { featureFlags } from '@/src/db/schema';
import {
  featureFlagKeys,
  type FeatureFlagKey,
} from '@/src/site-config/contracts';

import { SITE_CONFIG_TAG } from './cache';
import {
  activateDatabaseReadFallback,
  hasActiveDatabaseReadFallback,
  shouldUseDatabaseReadFallback,
} from './database-read-fallback';
import { featureFlagDefaults } from './defaults';
import { invalidateSiteConfigCache } from './public-config';

type FeatureFlagRows = Awaited<
  ReturnType<ReturnType<typeof getDb>['query']['featureFlags']['findMany']>
>;

export async function listFeatureFlags() {
  let rows: FeatureFlagRows;

  if (hasActiveDatabaseReadFallback()) {
    rows = [];
  } else {
    try {
      rows = await getDb().query.featureFlags.findMany({
        orderBy: (table, { asc }) => [asc(table.key)],
      });
    } catch (error) {
      if (!shouldUseDatabaseReadFallback(error)) {
        throw error;
      }

      activateDatabaseReadFallback(error, 'listFeatureFlags');
      rows = [];
    }
  }

  return featureFlagKeys.map((key) => ({
    key,
    enabled:
      rows.find((row) => row.key === key)?.enabled === 1
        ? true
        : featureFlagDefaults[key],
    description: rows.find((row) => row.key === key)?.description ?? null,
  }));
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
