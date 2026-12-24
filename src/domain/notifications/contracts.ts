import type { AppRole } from '@/src/domain/authorization';

export type NotificationStatus = 'unread' | 'read';

export type NotificationAudience = 'user' | 'role' | 'all';

export type NotificationRoleTarget = AppRole | 'ALL';

export type NotificationFeedItem = {
  id: string;
  title: string;
  body: string;
  href: string | null;
  status: NotificationStatus;
  createdAt: string;
};

export type NotificationPreview = {
  unreadCount: number;
  items: NotificationFeedItem[];
};

export type NotificationsPageData = NotificationPreview & {
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
};

export type SendAdminNotificationInput = {
  audience: NotificationAudience;
  targetUserId?: string;
  targetRole?: NotificationRoleTarget;
  title: string;
  body: string;
  href?: string;
};

export type NotificationError = {
  code: 'VALIDATION_ERROR' | 'NOT_FOUND';
  message: string;
};
