import { buildProfileImageUrl } from '@/src/profile/object-storage';

import type {
  GroupPendingInvitation,
  GroupSummary,
  GroupUserSummary,
  GroupViewerRole,
} from './contracts';
import type {
  GroupRecord,
  GroupUseCaseDeps,
  PendingInvitationRow,
  UserRecord,
} from './deps';

function resolveDisplayName(user: Pick<UserRecord, 'name' | 'email'>) {
  const trimmedName = user.name?.trim();

  if (trimmedName) {
    return trimmedName;
  }

  const emailPrefix = user.email?.split('@')[0]?.trim();
  return emailPrefix || 'User';
}

export function toUserSummary(user: UserRecord): GroupUserSummary {
  return {
    userId: user.id,
    tag: user.tag,
    displayName: resolveDisplayName(user),
    imageUrl: buildProfileImageUrl(user.image) ?? null,
  };
}

export function toPendingInvitation(
  row: PendingInvitationRow,
): GroupPendingInvitation {
  return {
    id: row.id,
    invitedUser: toUserSummary(row.invitedUser),
    invitedBy: toUserSummary(row.invitedBy),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function buildGroupSummary(
  group: GroupRecord,
  role: GroupViewerRole,
  deps: GroupUseCaseDeps,
): Promise<GroupSummary> {
  const [members, invitations] = await Promise.all([
    deps.listMembers(group.id),
    deps.listPendingInvitations(group.id),
  ]);

  return {
    id: group.id,
    name: group.name,
    description: group.description,
    visibility: group.visibility,
    ownerId: group.ownerId,
    role,
    memberCount: members.length,
    pendingInvitationCount: role === 'VIEWER' ? 0 : invitations.length,
  };
}
