import { and, count, eq } from 'drizzle-orm';

import { getDb } from '@/src/db/client';
import { notifications } from '@/src/db/schema';
import {
  failure,
  success,
  type ServiceResult,
} from '@/src/domain/shared/result';

import type {
  NotificationError,
  NotificationPreview,
  NotificationsPageData,
} from './contracts';
import { mapNotificationFeedItem } from './feed-item';

export async function getNotificationPreviewUseCase(
  userId: string,
  limit = 3,
): Promise<NotificationPreview> {
  const [items, unreadCountResult] = await Promise.all([
    getDb().query.notifications.findMany({
      where: (table, { eq: innerEq }) => innerEq(table.userId, userId),
      orderBy: (table, { desc: innerDesc }) => [innerDesc(table.createdAt)],
      limit,
    }),
    getDb()
      .select({ value: count() })
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.status, 'unread'),
        ),
      ),
  ]);

  return {
    unreadCount: unreadCountResult[0]?.value ?? 0,
    items: items.map(mapNotificationFeedItem),
  };
}

export async function getNotificationsPageDataUseCase(
  userId: string,
  options: { page?: number; pageSize?: number } = {},
): Promise<NotificationsPageData> {
  const pageSize = Math.min(
    Math.max(Math.trunc(options.pageSize ?? 20), 1),
    100,
  );
  const requestedPage = Math.max(Math.trunc(options.page ?? 1), 1);

  const [totalCountResult, unreadCountResult] = await Promise.all([
    getDb()
      .select({ value: count() })
      .from(notifications)
      .where(eq(notifications.userId, userId)),
    getDb()
      .select({ value: count() })
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.status, 'unread'),
        ),
      ),
  ]);

  const totalCount = totalCountResult[0]?.value ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const items =
    totalCount > 0
      ? await getDb().query.notifications.findMany({
          where: (table, { eq: innerEq }) => innerEq(table.userId, userId),
          orderBy: (table, { desc: innerDesc }) => [innerDesc(table.createdAt)],
          limit: pageSize,
          offset: (page - 1) * pageSize,
        })
      : [];

  return {
    unreadCount: unreadCountResult[0]?.value ?? 0,
    items: items.map(mapNotificationFeedItem),
    totalCount,
    page,
    pageSize,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages,
  };
}

export async function markAllNotificationsReadUseCase(userId: string) {
  await getDb()
    .update(notifications)
    .set({
      status: 'read',
      readAt: new Date(),
    })
    .where(
      and(eq(notifications.userId, userId), eq(notifications.status, 'unread')),
    );

  return success({ updated: true });
}

export async function markNotificationReadUseCase(
  userId: string,
  notificationId: string,
): Promise<ServiceResult<{ updated: boolean }, NotificationError>> {
  const updatedNotifications = await getDb()
    .update(notifications)
    .set({
      status: 'read',
      readAt: new Date(),
    })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, userId),
        eq(notifications.status, 'unread'),
      ),
    )
    .returning({ id: notifications.id });

  if (updatedNotifications.length > 0) {
    return success({ updated: true });
  }

  const existingNotification = await getDb().query.notifications.findFirst({
    where: (table, { and: innerAnd, eq: innerEq }) =>
      innerAnd(
        innerEq(table.id, notificationId),
        innerEq(table.userId, userId),
      ),
    columns: {
      id: true,
    },
  });

  if (!existingNotification) {
    return failure({
      code: 'NOT_FOUND',
      message: 'Notification not found.',
    });
  }

  return success({ updated: false });
}
