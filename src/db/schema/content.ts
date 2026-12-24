import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

import { users } from './identity';

export const blogPosts = pgTable(
  'BlogPost',
  {
    id: text('id').primaryKey(),
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    clientRequestId: text('clientRequestId').notNull(),
    title: text('title').notNull(),
    content: text('content').notNull(),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('BlogPost_userId_clientRequestId_key').on(
      table.userId,
      table.clientRequestId,
    ),
    index('BlogPost_userId_createdAt_idx').on(table.userId, table.createdAt),
    index('BlogPost_userId_updatedAt_idx').on(table.userId, table.updatedAt),
  ],
);

export const newsletterSubscriptions = pgTable(
  'NewsletterSubscription',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull(),
    locale: text('locale').notNull().default('en'),
    source: text('source').notNull().default('communication-page'),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('NewsletterSubscription_email_key').on(table.email),
    index('NewsletterSubscription_locale_idx').on(table.locale),
  ],
);
