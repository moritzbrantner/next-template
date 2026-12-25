import { defaultRolePermissionAssignments } from '@/src/domain/authorization';
import { getEnv } from '@/src/config/env';
import type {
  FeatureFlagKey,
  SiteSettingKey,
} from '@/src/site-config/contracts';

export const siteConfigDefaults: Record<SiteSettingKey, string> = {
  'site.name': 'Next Template',
  'site.url': getEnv().site.url,
  'seo.defaultTitle': 'Next Template',
  'seo.titleSuffix': ' | Next Template',
  'seo.defaultDescription':
    'Next.js application with auth, admin examples, and Drizzle/Postgres persistence.',
  'seo.defaultOgImage': '',
  'contact.supportEmail': 'support@example.com',
  'account.manualVerificationRequired': 'false',
  'analytics.pageVisitRetentionDays': '365',
  'analytics.defaultAdminReportWindow': '7d',
  'authorization.rolePermissions': JSON.stringify(
    defaultRolePermissionAssignments,
  ),
  'foundation.featureOverrides': JSON.stringify({}),
  'foundation.roleFeatureOverrides': JSON.stringify({}),
};

export const featureFlagDefaults: Record<FeatureFlagKey, boolean> = {
  'marketing.blog': true,
  'marketing.changelog': true,
  'marketing.announcements': true,
  'analytics.pageVisits': true,
};

/** What an operator stored, or the default while nothing is stored. */
export function resolveFeatureFlag(
  key: FeatureFlagKey,
  row: { enabled: number } | undefined,
) {
  return row ? row.enabled === 1 : featureFlagDefaults[key];
}
