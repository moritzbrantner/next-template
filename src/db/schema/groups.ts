import {
  index,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

import {
  groupInvitationStatusEnum,
  groupMemberRoleEnum,
  groupVisibilityEnum,
} from './enums';
import { users } from './identity';

export const groups = pgTable(
  'Group',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    visibility: groupVisibilityEnum('visibility').notNull().default('PRIVATE'),
    ownerId: text('ownerId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('Group_ownerId_idx').on(table.ownerId),
    index('Group_name_idx').on(table.name),
    index('Group_visibility_idx').on(table.visibility),
  ],
);

export const groupMemberships = pgTable(
  'GroupMembership',
  {
    groupId: text('groupId')
      .notNull()
      .references(() => groups.id, {
        onDelete: 'cascade',
        onUpdate: 'cascade',
      }),
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    role: groupMemberRoleEnum('role').notNull().default('MEMBER'),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      columns: [table.groupId, table.userId],
      name: 'GroupMembership_pkey',
    }),
    index('GroupMembership_groupId_role_idx').on(table.groupId, table.role),
    index('GroupMembership_userId_idx').on(table.userId),
  ],
);

export const groupInvitations = pgTable(
  'GroupInvitation',
  {
    id: text('id').primaryKey(),
    groupId: text('groupId')
      .notNull()
      .references(() => groups.id, {
        onDelete: 'cascade',
        onUpdate: 'cascade',
      }),
    invitedUserId: text('invitedUserId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    invitedByUserId: text('invitedByUserId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    status: groupInvitationStatusEnum('status').notNull().default('pending'),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
    respondedAt: timestamp('respondedAt', {
      withTimezone: false,
      mode: 'date',
    }),
  },
  (table) => [
    index('GroupInvitation_groupId_status_idx').on(table.groupId, table.status),
    index('GroupInvitation_invitedUserId_status_idx').on(
      table.invitedUserId,
      table.status,
    ),
    index('GroupInvitation_invitedByUserId_idx').on(table.invitedByUserId),
  ],
);

export const groupMessages = pgTable(
  'GroupMessage',
  {
    id: text('id').primaryKey(),
    groupId: text('groupId')
      .notNull()
      .references(() => groups.id, {
        onDelete: 'cascade',
        onUpdate: 'cascade',
      }),
    senderUserId: text('senderUserId')
      .notNull()
      .references(() => users.id, {
        onDelete: 'cascade',
        onUpdate: 'cascade',
      }),
    body: text('body').notNull(),
    kind: text('kind').notNull().default('text'),
    metadata: jsonb('metadata')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    pinnedAt: timestamp('pinnedAt', { withTimezone: false, mode: 'date' }),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('GroupMessage_groupId_createdAt_idx').on(
      table.groupId,
      table.createdAt,
    ),
    index('GroupMessage_groupId_pinnedAt_idx').on(
      table.groupId,
      table.pinnedAt,
    ),
    index('GroupMessage_senderUserId_idx').on(table.senderUserId),
  ],
);
