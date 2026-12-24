import { index, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

import { notificationAudienceEnum, notificationStatusEnum } from './enums';
import { users } from './identity';

export const notifications = pgTable(
  'Notification',
  {
    id: text('id').primaryKey(),
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    actorId: text('actorId').references(() => users.id, {
      onDelete: 'set null',
      onUpdate: 'cascade',
    }),
    title: text('title').notNull(),
    body: text('body').notNull(),
    kind: text('kind').notNull().default('text'),
    metadata: jsonb('metadata')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    pinnedAt: timestamp('pinnedAt', { withTimezone: false, mode: 'date' }),
    href: text('href'),
    status: notificationStatusEnum('status').notNull().default('unread'),
    audience: notificationAudienceEnum('audience').notNull().default('user'),
    audienceValue: text('audienceValue'),
    readAt: timestamp('readAt', { withTimezone: false, mode: 'date' }),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('Notification_userId_createdAt_idx').on(
      table.userId,
      table.createdAt,
    ),
    index('Notification_userId_status_idx').on(table.userId, table.status),
    index('Notification_userId_pinnedAt_idx').on(table.userId, table.pinnedAt),
    index('Notification_actorId_idx').on(table.actorId),
    index('Notification_audience_idx').on(table.audience, table.audienceValue),
  ],
);
