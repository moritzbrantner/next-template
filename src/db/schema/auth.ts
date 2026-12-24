import {
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

import { users } from './identity';

export const appRoles = pgTable('AppRole', {
  id: text('id').primaryKey(),
  label: text('label').notNull(),
  description: text('description'),
  permissions: jsonb('permissions').$type<readonly string[]>().notNull(),
  createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
    .notNull()
    .defaultNow(),
});

export const userRoles = pgTable(
  'UserRole',
  {
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    roleId: text('roleId')
      .notNull()
      .references(() => appRoles.id, {
        onDelete: 'cascade',
        onUpdate: 'cascade',
      }),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      columns: [table.userId, table.roleId],
      name: 'UserRole_pkey',
    }),
    index('UserRole_userId_idx').on(table.userId),
    index('UserRole_roleId_idx').on(table.roleId),
  ],
);

export const accounts = pgTable(
  'Account',
  {
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    type: text('type').notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('providerAccountId').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (table) => [
    primaryKey({
      columns: [table.provider, table.providerAccountId],
      name: 'Account_pkey',
    }),
    index('Account_userId_idx').on(table.userId),
  ],
);

export const sessions = pgTable(
  'Session',
  {
    sessionToken: text('sessionToken').notNull().primaryKey(),
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    expires: timestamp('expires', {
      withTimezone: false,
      mode: 'date',
    }).notNull(),
  },
  (table) => [index('Session_userId_idx').on(table.userId)],
);

export const verificationTokens = pgTable(
  'VerificationToken',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: timestamp('expires', {
      withTimezone: false,
      mode: 'date',
    }).notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.identifier, table.token],
      name: 'VerificationToken_pkey',
    }),
    uniqueIndex('VerificationToken_token_key').on(table.token),
  ],
);
