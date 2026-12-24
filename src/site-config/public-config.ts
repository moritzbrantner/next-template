import { unstable_cache } from 'next/cache';
import { inArray } from 'drizzle-orm';

import { getDb } from '@/src/db/client';
import { featureFlags, siteSettings } from '@/src/db/schema';
import {
  featureFlagKeys,
  publicSiteSettingKeys,
  type FeatureFlagKey,
  type PublicSiteConfig,
  type PublicSiteSettingKey,
} from '@/src/site-config/contracts';

import { CACHE_TTL_MS, SITE_CONFIG_TAG } from './cache';
import {
  activateDatabaseReadFallback,
  hasActiveDatabaseReadFallback,
  shouldUseDatabaseReadFallback,
} from './database-read-fallback';
import { featureFlagDefaults, siteConfigDefaults } from './defaults';

let siteConfigCache:
  | {
      expiresAt: number;
      value: PublicSiteConfig;
    }
  | undefined;

function normalizeBoolean(value: number) {
  return value === 1;
}

export function invalidateSiteConfigCache() {
  siteConfigCache = undefined;
}

function getDefaultPublicSiteConfig(): PublicSiteConfig {
  return {
    siteName: siteConfigDefaults['site.name'],
    siteUrl: siteConfigDefaults['site.url'],
    seo: {
      defaultTitle: siteConfigDefaults['seo.defaultTitle'],
      titleSuffix: siteConfigDefaults['seo.titleSuffix'],
      defaultDescription: siteConfigDefaults['seo.defaultDescription'],
      defaultOgImage: siteConfigDefaults['seo.defaultOgImage'] || null,
    },
    contact: {
      supportEmail: siteConfigDefaults['contact.supportEmail'],
    },
    flags: Object.fromEntries(
      featureFlagKeys.map((key) => [key, featureFlagDefaults[key]]),
    ) as Record<FeatureFlagKey, boolean>,
  };
}

async function loadPublicSiteConfig(): Promise<PublicSiteConfig> {
  if (siteConfigCache && siteConfigCache.expiresAt > Date.now()) {
    return siteConfigCache.value;
  }

  let value = getDefaultPublicSiteConfig();

  if (!hasActiveDatabaseReadFallback()) {
    try {
      const [settingRows, flagRows] = await Promise.all([
        getDb()
          .select()
          .from(siteSettings)
          .where(inArray(siteSettings.key, [...publicSiteSettingKeys])),
        getDb()
          .select()
          .from(featureFlags)
          .where(inArray(featureFlags.key, [...featureFlagKeys])),
      ]);

      const settings = Object.fromEntries(
        publicSiteSettingKeys.map((key) => [
          key,
          settingRows.find((row) => row.key === key)?.value ??
            siteConfigDefaults[key],
        ]),
      ) as Record<PublicSiteSettingKey, string>;

      const flags = Object.fromEntries(
        featureFlagKeys.map((key) => [
          key,
          normalizeBoolean(
            flagRows.find((row) => row.key === key)?.enabled ??
              (featureFlagDefaults[key] ? 1 : 0),
          ),
        ]),
      ) as Record<FeatureFlagKey, boolean>;

      value = {
        siteName: settings['site.name'],
        siteUrl: settings['site.url'],
        seo: {
          defaultTitle: settings['seo.defaultTitle'],
          titleSuffix: settings['seo.titleSuffix'],
          defaultDescription: settings['seo.defaultDescription'],
          defaultOgImage: settings['seo.defaultOgImage'] || null,
        },
        contact: {
          supportEmail: settings['contact.supportEmail'],
        },
        flags,
      };
    } catch (error) {
      if (!shouldUseDatabaseReadFallback(error)) {
        throw error;
      }

      activateDatabaseReadFallback(error, 'getPublicSiteConfig');
    }
  }

  siteConfigCache = {
    value,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return value;
}

const getCachedPublicSiteConfig = unstable_cache(
  loadPublicSiteConfig,
  ['public-site-config'],
  {
    revalidate: CACHE_TTL_MS / 1000,
    tags: [SITE_CONFIG_TAG],
  },
);

export async function getPublicSiteConfig(): Promise<PublicSiteConfig> {
  return getCachedPublicSiteConfig();
}
