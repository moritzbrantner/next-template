import type {
  ChatMessageKind,
  ChatMessageMetadata,
} from '@/src/domain/chat/messages';

export type GroupMemberRole = 'OWNER' | 'ADMIN' | 'MEMBER';

export type GroupVisibility = 'PUBLIC' | 'PRIVATE';

export type GroupViewerRole = GroupMemberRole | 'VIEWER';

export type GroupInvitationStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'revoked';

export type GroupError = {
  code: 'VALIDATION_ERROR' | 'NOT_FOUND' | 'FORBIDDEN' | 'CONFLICT';
  message: string;
};

export type GroupUserSummary = {
  userId: string;
  tag: string;
  displayName: string;
  imageUrl: string | null;
};

export type GroupSummary = {
  id: string;
  name: string;
  description: string | null;
  visibility: GroupVisibility;
  ownerId: string;
  role: GroupViewerRole;
  memberCount: number;
  pendingInvitationCount: number;
};

export type GroupInvitationSummary = {
  id: string;
  groupId: string;
  groupName: string;
  invitedBy: GroupUserSummary;
  createdAt: string;
};

export type GroupMemberSummary = GroupUserSummary & {
  role: GroupMemberRole;
  joinedAt: string;
};

export type GroupPendingInvitation = {
  id: string;
  invitedUser: GroupUserSummary;
  invitedBy: GroupUserSummary;
  createdAt: string;
};

export type GroupChatMessage = {
  id: string;
  groupId: string;
  sender: GroupUserSummary;
  body: string;
  kind: ChatMessageKind;
  metadata: ChatMessageMetadata;
  pinnedAt: string | null;
  createdAt: string;
};

export type GroupsPageData = {
  groups: GroupSummary[];
  invitations: GroupInvitationSummary[];
};

export type GroupDetail = GroupSummary & {
  members: GroupMemberSummary[];
  pendingInvitations: GroupPendingInvitation[];
  messages: GroupChatMessage[];
  canInvite: boolean;
  canManageMembers: boolean;
  canSendMessages: boolean;
};
