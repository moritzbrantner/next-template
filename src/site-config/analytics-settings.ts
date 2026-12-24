import { getDb } from '@/src/db/client';
import {
  analyticsSiteSettingKeys,
  type AnalyticsSiteSettingKey,
} from '@/src/site-config/contracts';
import type { AdminReportWindow } from '@/src/domain/admin-reports/use-cases';

import {
  activateDatabaseReadFallback,
  hasActiveDatabaseReadFallback,
  shouldUseDatabaseReadFallback,
} from './database-read-fallback';
import { siteConfigDefaults } from './defaults';
import { listSiteSettingsByKeys } from './settings';

export type AdminAnalyticsSettings = {
  pageVisitRetentionDays: number;
  defaultAdminReportWindow: AdminReportWindow;
};

export type AnalyticsPruneStatus = {
  pruningPolicy: string;
  lastSuccessfulRunAt: string | null;
};

function parsePositiveInteger(value: string, fallback: number) {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

function parseAdminReportWindow(value: string): AdminReportWindow {
  return value === '24h' || value === '30d' || value === '7d' ? value : '7d';
}

export async function listAnalyticsSettings() {
  return listSiteSettingsByKeys(analyticsSiteSettingKeys);
}

export async function getAdminAnalyticsSettings(): Promise<AdminAnalyticsSettings> {
  const settings = await listAnalyticsSettings();
  const values = Object.fromEntries(
    settings.map((setting) => [setting.key, setting.value]),
  ) as Record<AnalyticsSiteSettingKey, string>;

  return {
    pageVisitRetentionDays: parsePositiveInteger(
      values['analytics.pageVisitRetentionDays'],
      parsePositiveInteger(
        siteConfigDefaults['analytics.pageVisitRetentionDays'],
        365,
      ),
    ),
    defaultAdminReportWindow: parseAdminReportWindow(
      values['analytics.defaultAdminReportWindow'],
    ),
  };
}

export async function getAnalyticsPruneStatus(): Promise<AnalyticsPruneStatus> {
  const analyticsSettings = await getAdminAnalyticsSettings();

  if (hasActiveDatabaseReadFallback()) {
    return {
      pruningPolicy: `Prune page visits older than ${analyticsSettings.pageVisitRetentionDays} days.`,
      lastSuccessfulRunAt: null,
    };
  }

  try {
    const [latestRun] = await getDb().query.jobOutbox.findMany({
      where: (table, { and: innerAnd, eq: innerEq }) =>
        innerAnd(
          innerEq(table.jobName, 'pruneAnalytics'),
          innerEq(table.status, 'completed'),
        ),
      orderBy: (table, { desc }) => [desc(table.updatedAt)],
      limit: 1,
      columns: {
        updatedAt: true,
      },
    });

    return {
      pruningPolicy: `Prune page visits older than ${analyticsSettings.pageVisitRetentionDays} days.`,
      lastSuccessfulRunAt: latestRun?.updatedAt.toISOString() ?? null,
    };
  } catch (error) {
    if (!shouldUseDatabaseReadFallback(error)) {
      throw error;
    }

    activateDatabaseReadFallback(error, 'getAnalyticsPruneStatus');
    return {
      pruningPolicy: `Prune page visits older than ${analyticsSettings.pageVisitRetentionDays} days.`,
      lastSuccessfulRunAt: null,
    };
  }
}
