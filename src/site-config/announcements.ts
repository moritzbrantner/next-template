import { revalidateTag, unstable_cache } from 'next/cache';
import { eq } from 'drizzle-orm';

import { getDb } from '@/src/db/client';
import { siteAnnouncements } from '@/src/db/schema';
import {
  failure,
  success,
  type ServiceResult,
} from '@/src/domain/shared/result';
import type { AppLocale } from '@/i18n/routing';

import { CACHE_TTL_MS } from './cache';
import {
  activateDatabaseReadFallback,
  hasActiveDatabaseReadFallback,
  shouldUseDatabaseReadFallback,
} from './database-read-fallback';

export const siteAnnouncementStatuses = [
  'draft',
  'scheduled',
  'published',
  'archived',
] as const;

export type SiteAnnouncementStatus = (typeof siteAnnouncementStatuses)[number];

export type SiteAnnouncementRecord = {
  id: string;
  locale: string;
  title: string;
  body: string;
  href: string | null;
  status: SiteAnnouncementStatus;
  publishAt: string | null;
  unpublishAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SiteAnnouncementInput = {
  id?: string;
  locale: AppLocale;
  title: string;
  body: string;
  href?: string;
  status: SiteAnnouncementStatus;
  publishAt?: Date | null;
  unpublishAt?: Date | null;
};

export type SiteAnnouncementValidationErrors = Partial<
  Record<'title' | 'body' | 'status' | 'publishAt' | 'unpublishAt', string>
>;

export type SiteAnnouncementError = {
  message: string;
  fieldErrors: SiteAnnouncementValidationErrors;
};

export type SaveAnnouncementResult = ServiceResult<
  {
    id: string;
    locale: AppLocale;
    status: SiteAnnouncementStatus;
    publishAt: Date | null;
    unpublishAt: Date | null;
  },
  SiteAnnouncementError
>;

type SiteAnnouncementRows = Awaited<
  ReturnType<ReturnType<typeof getDb>['query']['siteAnnouncements']['findMany']>
>;

const ACTIVE_ANNOUNCEMENTS_TAG = 'site-announcements';

function isInvalidDate(value: Date | null | undefined) {
  return value instanceof Date && Number.isNaN(value.getTime());
}

export async function listAnnouncements(
  locale?: AppLocale,
): Promise<SiteAnnouncementRecord[]> {
  let rows: SiteAnnouncementRows;

  if (hasActiveDatabaseReadFallback()) {
    rows = [];
  } else {
    try {
      rows = await getDb().query.siteAnnouncements.findMany({
        where: locale
          ? (table, { eq: equals }) => equals(table.locale, locale)
          : undefined,
        orderBy: (table, { desc }) => [desc(table.updatedAt)],
      });
    } catch (error) {
      if (!shouldUseDatabaseReadFallback(error)) {
        throw error;
      }

      activateDatabaseReadFallback(error, 'listAnnouncements');
      rows = [];
    }
  }

  return rows.map((row) => ({
    id: row.id,
    locale: row.locale,
    title: row.title,
    body: row.body,
    href: row.href,
    status: row.status,
    publishAt: row.publishAt?.toISOString() ?? null,
    unpublishAt: row.unpublishAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

async function loadActiveAnnouncements(locale: AppLocale) {
  const now = new Date();

  let rows: SiteAnnouncementRows;

  if (hasActiveDatabaseReadFallback()) {
    rows = [];
  } else {
    try {
      rows = await getDb().query.siteAnnouncements.findMany({
        where: (table, { and, eq: equals, gt, isNull, lte, or }) =>
          and(
            equals(table.locale, locale),
            equals(table.status, 'published'),
            or(isNull(table.publishAt), lte(table.publishAt, now)),
            or(isNull(table.unpublishAt), gt(table.unpublishAt, now)),
          ),
        orderBy: (table, { desc }) => [desc(table.updatedAt)],
      });
    } catch (error) {
      if (!shouldUseDatabaseReadFallback(error)) {
        throw error;
      }

      activateDatabaseReadFallback(error, 'getActiveAnnouncements');
      rows = [];
    }
  }

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    href: row.href,
  }));
}

const getCachedActiveAnnouncements = unstable_cache(
  loadActiveAnnouncements,
  ['active-announcements'],
  {
    revalidate: CACHE_TTL_MS / 1000,
    tags: [ACTIVE_ANNOUNCEMENTS_TAG],
  },
);

export async function getActiveAnnouncements(locale: AppLocale) {
  return getCachedActiveAnnouncements(locale);
}

export async function getAnnouncementById(id: string) {
  if (hasActiveDatabaseReadFallback()) {
    return null;
  }

  let row;

  try {
    row = await getDb().query.siteAnnouncements.findFirst({
      where: (table, { eq: equals }) => equals(table.id, id),
    });
  } catch (error) {
    if (!shouldUseDatabaseReadFallback(error)) {
      throw error;
    }

    activateDatabaseReadFallback(error, 'getAnnouncementById');
    return null;
  }

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    locale: row.locale,
    title: row.title,
    body: row.body,
    href: row.href,
    status: row.status,
    publishAt: row.publishAt,
    unpublishAt: row.unpublishAt,
  };
}

export function validateAnnouncementInput(
  input: SiteAnnouncementInput,
): ServiceResult<
  {
    title: string;
    body: string;
    href: string | null;
    status: SiteAnnouncementStatus;
    publishAt: Date | null;
    unpublishAt: Date | null;
  },
  SiteAnnouncementError
> {
  const title = input.title.trim();
  const body = input.body.trim();
  const href = input.href?.trim() || null;
  const publishAt = input.publishAt ?? null;
  const unpublishAt = input.unpublishAt ?? null;
  const fieldErrors: SiteAnnouncementValidationErrors = {};

  if (!title) {
    fieldErrors.title = 'Title is required.';
  }

  if (!body) {
    fieldErrors.body = 'Body is required.';
  }

  if (isInvalidDate(publishAt)) {
    fieldErrors.publishAt = 'Publish time must be a valid date.';
  }

  if (isInvalidDate(unpublishAt)) {
    fieldErrors.unpublishAt = 'Unpublish time must be a valid date.';
  }

  if (input.status === 'scheduled' && !publishAt) {
    fieldErrors.publishAt = 'Scheduled announcements require a publish time.';
  }

  if (unpublishAt && !publishAt && input.status !== 'published') {
    fieldErrors.unpublishAt =
      'Choose a publish time before scheduling an unpublish time.';
  }

  if (
    publishAt &&
    unpublishAt &&
    unpublishAt.getTime() <= publishAt.getTime()
  ) {
    fieldErrors.unpublishAt = 'Unpublish time must be later than publish time.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return failure({
      message: 'Announcement details are invalid.',
      fieldErrors,
    });
  }

  return success({
    title,
    body,
    href,
    status: input.status,
    publishAt,
    unpublishAt,
  });
}

export async function saveAnnouncement(
  input: SiteAnnouncementInput,
): Promise<SaveAnnouncementResult> {
  const validated = validateAnnouncementInput(input);

  if (!validated.ok) {
    return validated;
  }

  const id = input.id ?? crypto.randomUUID();
  const now = new Date();

  await getDb()
    .insert(siteAnnouncements)
    .values({
      id,
      locale: input.locale,
      title: validated.data.title,
      body: validated.data.body,
      href: validated.data.href,
      status: validated.data.status,
      publishAt: validated.data.publishAt,
      unpublishAt: validated.data.unpublishAt,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: siteAnnouncements.id,
      set: {
        locale: input.locale,
        title: validated.data.title,
        body: validated.data.body,
        href: validated.data.href,
        status: validated.data.status,
        publishAt: validated.data.publishAt,
        unpublishAt: validated.data.unpublishAt,
        updatedAt: now,
      },
    });

  revalidateTag(ACTIVE_ANNOUNCEMENTS_TAG, 'max');
  return success({
    id,
    locale: input.locale,
    status: validated.data.status,
    publishAt: validated.data.publishAt,
    unpublishAt: validated.data.unpublishAt,
  });
}

export async function publishAnnouncementNow(id: string) {
  await getDb()
    .update(siteAnnouncements)
    .set({
      status: 'published',
      updatedAt: new Date(),
    })
    .where(eq(siteAnnouncements.id, id));

  revalidateTag(ACTIVE_ANNOUNCEMENTS_TAG, 'max');
}

export async function archiveAnnouncementNow(id: string) {
  await getDb()
    .update(siteAnnouncements)
    .set({
      status: 'archived',
      updatedAt: new Date(),
    })
    .where(eq(siteAnnouncements.id, id));

  revalidateTag(ACTIVE_ANNOUNCEMENTS_TAG, 'max');
}

export async function deleteAnnouncement(id: string) {
  await getDb().delete(siteAnnouncements).where(eq(siteAnnouncements.id, id));
  revalidateTag(ACTIVE_ANNOUNCEMENTS_TAG, 'max');
}
