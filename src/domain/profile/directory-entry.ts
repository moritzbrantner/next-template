import { buildProfileImageUrl } from '@/src/profile/object-storage';

import { resolveDisplayName } from './display-name';
import type { ProfileDirectoryEntry } from './contracts';
import type { ProfileUserRecord } from './deps';

export function toProfileDirectoryEntry(
  user: ProfileUserRecord,
): ProfileDirectoryEntry {
  return {
    userId: user.id,
    tag: user.tag,
    displayName: resolveDisplayName(user),
    imageUrl: buildProfileImageUrl(user.image) ?? null,
  };
}
