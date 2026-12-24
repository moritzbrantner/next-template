import { pgEnum } from 'drizzle-orm/pg-core';

import { followerVisibilityRoles } from '@/src/profile/follower-visibility';

export const roleEnum = pgEnum('Role', [
  'SUPERADMIN',
  'ADMIN',
  'MANAGER',
  'USER',
]);

export const followerVisibilityEnum = pgEnum(
  'FollowerVisibility',
  followerVisibilityRoles,
);

export const notificationStatusEnum = pgEnum('NotificationStatus', [
  'unread',
  'read',
]);

export const notificationAudienceEnum = pgEnum('NotificationAudience', [
  'user',
  'role',
  'all',
]);

export const siteAnnouncementStatusEnum = pgEnum('SiteAnnouncementStatus', [
  'draft',
  'scheduled',
  'published',
  'archived',
]);

export const jobOutboxStatusEnum = pgEnum('JobOutboxStatus', [
  'pending',
  'running',
  'retrying',
  'completed',
  'failed',
]);

export const groupMemberRoleEnum = pgEnum('GroupMemberRole', [
  'OWNER',
  'ADMIN',
  'MEMBER',
]);

export const groupInvitationStatusEnum = pgEnum('GroupInvitationStatus', [
  'pending',
  'accepted',
  'declined',
  'revoked',
]);

export const groupVisibilityEnum = pgEnum('GroupVisibility', [
  'PUBLIC',
  'PRIVATE',
]);

export const problemReportStatusEnum = pgEnum('ProblemReportStatus', [
  'open',
  'triaged',
  'closed',
]);
