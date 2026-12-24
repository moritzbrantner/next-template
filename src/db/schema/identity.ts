import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

import { followerVisibilityEnum, roleEnum } from './enums';

export const users = pgTable(
  'User',
  {
    id: text('id').primaryKey(),
    email: text('email'),
    tag: text('tag').notNull(),
    name: text('name'),
    image: text('image'),
    bannerImage: text('bannerImage'),
    emailVerified: timestamp('emailVerified', {
      withTimezone: false,
      mode: 'date',
    }),
    role: roleEnum('role').notNull().default('USER'),
    isSearchable: boolean('isSearchable').notNull().default(true),
    followerVisibility: followerVisibilityEnum('followerVisibility')
      .notNull()
      .default('PUBLIC'),
    passwordHash: text('passwordHash'),
    failedSignInAttempts: integer('failedSignInAttempts').notNull().default(0),
    lockoutUntil: timestamp('lockoutUntil', {
      withTimezone: false,
      mode: 'date',
    }),
    disabledAt: timestamp('disabledAt', {
      withTimezone: false,
      mode: 'date',
    }),
    disabledReason: text('disabledReason'),
    disabledById: text('disabledById'),
    lockoutClearedAt: timestamp('lockoutClearedAt', {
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
    uniqueIndex('User_email_key').on(table.email),
    uniqueIndex('User_tag_key').on(table.tag),
    index('User_email_idx').on(table.email),
    index('User_tag_idx').on(table.tag),
    index('User_role_idx').on(table.role),
    index('User_isSearchable_idx').on(table.isSearchable),
    index('User_followerVisibility_idx').on(table.followerVisibility),
  ],
);

export const profiles = pgTable(
  'Profile',
  {
    id: text('id').primaryKey(),
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    bio: text('bio'),
    locale: text('locale'),
    timezone: text('timezone'),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex('Profile_userId_key').on(table.userId)],
);

export const userFollows = pgTable(
  'UserFollow',
  {
    followerId: text('followerId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    followingId: text('followingId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      columns: [table.followerId, table.followingId],
      name: 'UserFollow_pkey',
    }),
    index('UserFollow_followerId_idx').on(table.followerId),
    index('UserFollow_followingId_idx').on(table.followingId),
  ],
);

export const userBlocks = pgTable(
  'UserBlock',
  {
    blockerId: text('blockerId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    blockedId: text('blockedId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      columns: [table.blockerId, table.blockedId],
      name: 'UserBlock_pkey',
    }),
    index('UserBlock_blockerId_idx').on(table.blockerId),
    index('UserBlock_blockedId_idx').on(table.blockedId),
  ],
);
