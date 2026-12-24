import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

import { users } from './identity';

export const securityRateLimitCounters = pgTable('SecurityRateLimitCounter', {
  key: text('key').primaryKey(),
  count: integer('count').notNull(),
  resetAt: timestamp('resetAt', {
    withTimezone: false,
    mode: 'date',
  }).notNull(),
  updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
    .notNull()
    .defaultNow(),
});

export const securityAuditLogs = pgTable(
  'SecurityAuditLog',
  {
    id: text('id').primaryKey(),
    actorId: text('actorId'),
    action: text('action').notNull(),
    outcome: text('outcome').notNull(),
    statusCode: integer('statusCode').notNull(),
    metadata: jsonb('metadata').notNull().default({}),
    timestamp: timestamp('timestamp', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('SecurityAuditLog_actorId_idx').on(table.actorId),
    index('SecurityAuditLog_action_idx').on(table.action),
  ],
);

export const pageVisits = pgTable(
  'PageVisit',
  {
    id: text('id').primaryKey(),
    userId: text('userId').references(() => users.id, {
      onDelete: 'set null',
      onUpdate: 'cascade',
    }),
    trackingVersion: integer('trackingVersion').notNull().default(2),
    visitorId: text('visitorId').notNull(),
    sessionId: text('sessionId').notNull(),
    href: text('href').notNull(),
    pathname: text('pathname').notNull(),
    canonicalPath: text('canonicalPath').notNull(),
    routeGroup: text('routeGroup').notNull(),
    isAuthenticated: boolean('isAuthenticated').notNull().default(false),
    previousPathname: text('previousPathname'),
    previousCanonicalPath: text('previousCanonicalPath'),
    referrerType: text('referrerType').notNull().default('direct'),
    referrerHost: text('referrerHost'),
    visitedAt: timestamp('visitedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('PageVisit_userId_visitedAt_idx').on(table.userId, table.visitedAt),
    index('PageVisit_sessionId_visitedAt_idx').on(
      table.sessionId,
      table.visitedAt,
    ),
    index('PageVisit_visitorId_visitedAt_idx').on(
      table.visitorId,
      table.visitedAt,
    ),
    index('PageVisit_canonicalPath_visitedAt_idx').on(
      table.canonicalPath,
      table.visitedAt,
    ),
    index('PageVisit_previousCanonicalPath_visitedAt_idx').on(
      table.previousCanonicalPath,
      table.visitedAt,
    ),
    index('PageVisit_routeGroup_visitedAt_idx').on(
      table.routeGroup,
      table.visitedAt,
    ),
    index('PageVisit_isAuthenticated_visitedAt_idx').on(
      table.isAuthenticated,
      table.visitedAt,
    ),
    index('PageVisit_pathname_idx').on(table.pathname),
    index('PageVisit_visitedAt_idx').on(table.visitedAt),
  ],
);

export const pageVisitQueryParameters = pgTable(
  'PageVisitQueryParameter',
  {
    id: text('id').primaryKey(),
    pageVisitId: text('pageVisitId')
      .notNull()
      .references(() => pageVisits.id, {
        onDelete: 'cascade',
        onUpdate: 'cascade',
      }),
    key: text('key').notNull(),
    value: text('value').notNull(),
    position: integer('position').notNull(),
  },
  (table) => [
    index('PageVisitQueryParameter_pageVisitId_idx').on(table.pageVisitId),
    index('PageVisitQueryParameter_key_idx').on(table.key),
    index('PageVisitQueryParameter_key_value_idx').on(table.key, table.value),
  ],
);
