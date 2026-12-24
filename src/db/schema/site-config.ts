import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

import { siteAnnouncementStatusEnum } from './enums';
import { users } from './identity';

export const siteSettings = pgTable('SiteSetting', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
    .notNull()
    .defaultNow(),
});

export const featureFlags = pgTable(
  'FeatureFlag',
  {
    key: text('key').primaryKey(),
    enabled: integer('enabled').notNull().default(0),
    description: text('description'),
    updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [index('FeatureFlag_enabled_idx').on(table.enabled)],
);

export const userFeatureOverrides = pgTable(
  'UserFeatureOverride',
  {
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    featureKey: text('featureKey').notNull(),
    enabled: boolean('enabled').notNull().default(false),
    updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      columns: [table.userId, table.featureKey],
      name: 'UserFeatureOverride_pkey',
    }),
    index('UserFeatureOverride_userId_idx').on(table.userId),
    index('UserFeatureOverride_featureKey_idx').on(table.featureKey),
  ],
);

export const siteAnnouncements = pgTable(
  'SiteAnnouncement',
  {
    id: text('id').primaryKey(),
    locale: text('locale').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    href: text('href'),
    status: siteAnnouncementStatusEnum('status').notNull().default('draft'),
    publishAt: timestamp('publishAt', { withTimezone: false, mode: 'date' }),
    unpublishAt: timestamp('unpublishAt', {
      withTimezone: false,
      mode: 'date',
    }),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('SiteAnnouncement_locale_status_idx').on(table.locale, table.status),
    index('SiteAnnouncement_publishAt_idx').on(table.publishAt),
  ],
);
