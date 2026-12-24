import { buildProfileImageUrl } from '@/src/profile/object-storage';
import { resolveDisplayName } from '@/src/domain/profile/display-name';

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
