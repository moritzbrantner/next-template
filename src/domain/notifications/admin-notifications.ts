import { getDb } from '@/src/db/client';
import { notifications } from '@/src/db/schema';
import {
  failure,
  success,
  type ServiceResult,
} from '@/src/domain/shared/result';

import type {
  NotificationError,
  SendAdminNotificationInput,
} from './contracts';

async function resolveTargetUserIds(
  input: SendAdminNotificationInput,
): Promise<string[]> {
  if (input.audience === 'user') {
    if (!input.targetUserId) {
      return [];
    }

    const targetUserId = input.targetUserId;
    const user = await getDb().query.users.findFirst({
      where: (table, { eq: innerEq }) => innerEq(table.id, targetUserId),
    });

    return user ? [user.id] : [];
  }

  if (input.audience === 'role') {
    if (!input.targetRole || input.targetRole === 'ALL') {
      return [];
    }

    const targetRole = input.targetRole;
    const roleRecipients = await getDb().query.users.findMany({
      where: (table, { eq: innerEq }) => innerEq(table.role, targetRole),
      columns: { id: true },
    });

    return roleRecipients.map((user) => user.id);
  }

  const allRecipients = await getDb().query.users.findMany({
    columns: { id: true },
  });

  return allRecipients.map((user) => user.id);
}

function validateNotificationInput(
  input: SendAdminNotificationInput,
): NotificationError | null {
  const title = input.title.trim();
  const body = input.body.trim();
  const href = input.href?.trim();

  if (title.length < 3 || title.length > 120) {
    return {
      code: 'VALIDATION_ERROR',
      message: 'Notification titles must be between 3 and 120 characters.',
    };
  }

  if (body.length < 5 || body.length > 500) {
    return {
      code: 'VALIDATION_ERROR',
      message: 'Notification messages must be between 5 and 500 characters.',
    };
  }

  if (href && !href.startsWith('/')) {
    return {
      code: 'VALIDATION_ERROR',
      message: 'Notification links must start with "/".',
    };
  }

  if (input.audience === 'user' && !input.targetUserId) {
    return {
      code: 'VALIDATION_ERROR',
      message: 'Choose a user to notify.',
    };
  }

  if (
    input.audience === 'role' &&
    (!input.targetRole || input.targetRole === 'ALL')
  ) {
    return {
      code: 'VALIDATION_ERROR',
      message: 'Choose a role group to notify.',
    };
  }

  return null;
}

export async function sendAdminNotificationUseCase(
  actorUserId: string,
  input: SendAdminNotificationInput,
): Promise<ServiceResult<{ recipientCount: number }, NotificationError>> {
  const validationError = validateNotificationInput(input);

  if (validationError) {
    return failure(validationError);
  }

  const targetUserIds = [...new Set(await resolveTargetUserIds(input))];

  if (targetUserIds.length === 0) {
    return failure({
      code: 'NOT_FOUND',
      message: 'No matching recipients were found.',
    });
  }

  const now = new Date();
  const title = input.title.trim();
  const body = input.body.trim();
  const href = input.href?.trim() || null;
  const audienceValue =
    input.audience === 'user'
      ? (input.targetUserId ?? null)
      : input.audience === 'role'
        ? (input.targetRole ?? null)
        : 'ALL';

  await getDb()
    .insert(notifications)
    .values(
      targetUserIds.map((userId) => ({
        id: crypto.randomUUID(),
        userId,
        actorId: actorUserId,
        title,
        body,
        href,
        audience: input.audience,
        audienceValue,
        createdAt: now,
      })),
    );

  return success({
    recipientCount: targetUserIds.length,
  });
}
