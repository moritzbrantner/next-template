import { toRequiredIsoString } from '@/src/domain/shared/iso-date';

import type { NotificationFeedItem, NotificationStatus } from './contracts';

export function mapNotificationFeedItem(item: {
  id: string;
  title: string;
  body: string;
  href: string | null;
  status: NotificationStatus;
  createdAt: Date;
}): NotificationFeedItem {
  return {
    id: item.id,
    title: item.title,
    body: item.body,
    href: item.href,
    status: item.status,
    createdAt: toRequiredIsoString(item.createdAt),
  };
}
