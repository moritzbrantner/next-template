import {
  isAdmin,
  isSuperAdmin,
  type AppRole,
} from '@/src/domain/authorization';
import {
  failure,
  success,
  type ServiceResult,
} from '@/src/domain/shared/result';

import { toChatMessage } from './chat';
import type {
  GroupDetail,
  GroupError,
  GroupInvitationSummary,
  GroupMemberSummary,
  GroupsPageData,
  GroupSummary,
} from './contracts';
import {
  getGroupUseCaseDeps,
  type GroupMembershipRow,
  type GroupUseCaseDeps,
  type MemberRow,
  type PendingInvitationForUserRow,
} from './deps';
import { isGroupAdmin } from './roles';
import { toPendingInvitation, toUserSummary } from './summaries';

function toGroupSummary(row: GroupMembershipRow): GroupSummary {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    visibility: row.visibility,
    ownerId: row.ownerId,
    role: row.role,
    memberCount: Number(row.memberCount),
    pendingInvitationCount: Number(row.pendingInvitationCount),
  };
}

function toInvitationSummary(
  row: PendingInvitationForUserRow,
): GroupInvitationSummary {
  return {
    id: row.id,
    groupId: row.groupId,
    groupName: row.group.name,
    invitedBy: toUserSummary(row.inviter),
    createdAt: row.createdAt.toISOString(),
  };
}

function toMemberSummary(row: MemberRow): GroupMemberSummary {
  return {
    ...toUserSummary(row.user),
    role: row.role,
    joinedAt: row.createdAt.toISOString(),
  };
}

export async function getGroupsPageDataUseCase(
  userId: string,
  actorRole: AppRole,
  deps: GroupUseCaseDeps = getGroupUseCaseDeps(),
): Promise<ServiceResult<GroupsPageData, GroupError>> {
  const user = await deps.findUserById(userId);

  if (!user) {
    return failure({
      code: 'NOT_FOUND',
      message: 'User account was not found.',
    });
  }

  const [groupRows, invitationRows] = await Promise.all([
    deps.listGroupsForUser(userId, actorRole),
    deps.listPendingInvitationsForUser(userId),
  ]);

  return success({
    groups: groupRows.map(toGroupSummary),
    invitations: invitationRows.map(toInvitationSummary),
  });
}

export async function getGroupDetailUseCase(
  actorUserId: string,
  actorRole: AppRole,
  groupId: string,
  deps: GroupUseCaseDeps = getGroupUseCaseDeps(),
): Promise<ServiceResult<GroupDetail, GroupError>> {
  const [group, membership] = await Promise.all([
    deps.findGroupById(groupId),
    deps.findMembership(groupId, actorUserId),
  ]);

  if (!group) {
    return failure({
      code: 'NOT_FOUND',
      message: 'Group was not found.',
    });
  }

  const canViewAsAdmin =
    isSuperAdmin(actorRole) ||
    (isAdmin(actorRole) && group.visibility === 'PUBLIC');

  if (!membership && !canViewAsAdmin) {
    return failure({
      code: 'FORBIDDEN',
      message: 'You are not a member of this group.',
    });
  }

  const viewerRole = membership?.role ?? 'VIEWER';
  const canInvite = membership ? isGroupAdmin(membership.role) : false;
  const canManageMembers = membership
    ? membership.role === 'OWNER' || membership.role === 'ADMIN'
    : false;

  const [memberRows, invitationRows, messageRows] = await Promise.all([
    deps.listMembers(groupId),
    canInvite ? deps.listPendingInvitations(groupId) : Promise.resolve([]),
    deps.listMessages(groupId),
  ]);

  return success({
    id: group.id,
    name: group.name,
    description: group.description,
    visibility: group.visibility,
    ownerId: group.ownerId,
    role: viewerRole,
    memberCount: memberRows.length,
    pendingInvitationCount: invitationRows.length,
    members: memberRows.map(toMemberSummary),
    pendingInvitations: invitationRows.map(toPendingInvitation),
    messages: messageRows.map(toChatMessage),
    canInvite,
    canManageMembers,
    canSendMessages: Boolean(membership),
  });
}
