import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

import { jobOutboxStatusEnum } from './enums';

export const jobOutbox = pgTable(
  'JobOutbox',
  {
    id: text('id').primaryKey(),
    jobName: text('jobName').notNull(),
    payload: jsonb('payload').notNull(),
    status: jobOutboxStatusEnum('status').notNull().default('pending'),
    runAt: timestamp('runAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
    attempts: integer('attempts').notNull().default(0),
    lastError: text('lastError'),
    lockedAt: timestamp('lockedAt', { withTimezone: false, mode: 'date' }),
    createdAt: timestamp('createdAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updatedAt', { withTimezone: false, mode: 'date' })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('JobOutbox_status_runAt_idx').on(table.status, table.runAt),
    index('JobOutbox_jobName_idx').on(table.jobName),
  ],
);
