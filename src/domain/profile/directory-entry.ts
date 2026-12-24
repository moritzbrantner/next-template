import { buildProfileImageUrl } from '@/src/profile/object-storage';

import type { ProfileDirectoryEntry } from './contracts';
import type { ProfileUserRecord } from './deps';

export function resolveProfileDisplayName(
  user: Pick<ProfileUserRecord, 'name' | 'email'>,
) {
  const trimmedName = user.name?.trim();

  if (trimmedName) {
    return trimmedName;
  }

  const emailPrefix = user.email?.split('@')[0]?.trim();
  return emailPrefix || 'User';
}

export function toProfileDirectoryEntry(
  user: ProfileUserRecord,
): ProfileDirectoryEntry {
  return {
    userId: user.id,
    tag: user.tag,
    displayName: resolveProfileDisplayName(user),
    imageUrl: buildProfileImageUrl(user.image) ?? null,
  };
}
