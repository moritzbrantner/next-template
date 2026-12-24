import { revalidateTag } from 'next/cache';

import { getDb } from '@/src/db/client';
import { siteSettings } from '@/src/db/schema';
import {
  accountSiteSettingKeys,
  publicSiteSettingKeys,
  type AccountSiteSettingKey,
  type SiteSettingKey,
} from '@/src/site-config/contracts';

import { SITE_CONFIG_TAG } from './cache';
import {
  activateDatabaseReadFallback,
  hasActiveDatabaseReadFallback,
  shouldUseDatabaseReadFallback,
} from './database-read-fallback';
import { siteConfigDefaults } from './defaults';
import { invalidateSiteConfigCache } from './public-config';

export type AccountRegistrationSettings = {
  manualVerificationRequired: boolean;
};

type SiteSettingsRows = Awaited<
  ReturnType<ReturnType<typeof getDb>['query']['siteSettings']['findMany']>
>;

export async function listSiteSettings() {
  let rows: SiteSettingsRows;

  if (hasActiveDatabaseReadFallback()) {
    rows = [];
  } else {
    try {
      rows = await getDb().query.siteSettings.findMany({
        orderBy: (table, { asc }) => [asc(table.key)],
      });
    } catch (error) {
      if (!shouldUseDatabaseReadFallback(error)) {
        throw error;
      }

      activateDatabaseReadFallback(error, 'listSiteSettings');
      rows = [];
    }
  }

  return publicSiteSettingKeys.map((key) => ({
    key,
    value:
      rows.find((row) => row.key === key)?.value ?? siteConfigDefaults[key],
  }));
}

export async function upsertSiteSetting(key: SiteSettingKey, value: string) {
  await getDb()
    .insert(siteSettings)
    .values({
      key,
      value,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: {
        value,
        updatedAt: new Date(),
      },
    });

  invalidateSiteConfigCache();
  revalidateTag(SITE_CONFIG_TAG, 'max');
}

function parseBooleanSetting(value: string): boolean {
  return value === 'true' || value === '1' || value === 'on';
}

export async function listSiteSettingsByKeys(keys: readonly SiteSettingKey[]) {
  let rows: SiteSettingsRows;

  if (hasActiveDatabaseReadFallback()) {
    rows = [];
  } else {
    try {
      rows = await getDb().query.siteSettings.findMany({
        where: (table, { inArray: innerInArray }) =>
          innerInArray(table.key, [...keys]),
        orderBy: (table, { asc }) => [asc(table.key)],
      });
    } catch (error) {
      if (!shouldUseDatabaseReadFallback(error)) {
        throw error;
      }

      activateDatabaseReadFallback(error, 'listSiteSettingsByKeys');
      rows = [];
    }
  }

  return keys.map((key) => ({
    key,
    value:
      rows.find((row) => row.key === key)?.value ?? siteConfigDefaults[key],
  }));
}

export async function listAccountRegistrationSettings() {
  return listSiteSettingsByKeys(accountSiteSettingKeys);
}

export async function getAccountRegistrationSettings(): Promise<AccountRegistrationSettings> {
  const settings = await listAccountRegistrationSettings();
  const values = Object.fromEntries(
    settings.map((setting) => [setting.key, setting.value]),
  ) as Record<AccountSiteSettingKey, string>;

  return {
    manualVerificationRequired: parseBooleanSetting(
      values['account.manualVerificationRequired'],
    ),
  };
}
