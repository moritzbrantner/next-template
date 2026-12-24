import type {
  ChatMessageKind,
  ChatMessageMetadata,
} from '@/src/domain/chat/messages';
import type { FollowerVisibilityRole } from '@/src/profile/follower-visibility';

export type ProfileError = {
  code: 'VALIDATION_ERROR' | 'NOT_FOUND' | 'FORBIDDEN' | 'CONFLICT';
  message: string;
};

export type ProfileViewPayload = {
  userId: string;
  tag: string;
  displayName: string;
  imageUrl: string | null;
  bannerImageUrl: string | null;
  followerCount: number;
  isOwnProfile: boolean;
  isFollowing: boolean;
  isFriend: boolean;
  isBlockedByViewer: boolean;
};

export type UpdateDisplayNamePayload = {
  displayName: string;
};

export type UpdateProfileTagPayload = {
  tag: string;
};

export type UpdateProfileImagePayload = {
  imageKey: string;
  imageUrl: string;
};

export type UpdateProfileBannerImagePayload = {
  imageKey: string;
  imageUrl: string;
};

export type ProfileDirectoryEntry = {
  userId: string;
  tag: string;
  displayName: string;
  imageUrl: string | null;
};

export type ProfileSearchEntry = ProfileDirectoryEntry & {
  followerCount: number;
  isFollowing: boolean;
  followsViewer: boolean;
  isFriend: boolean;
};

export type ProfileFollowerEntry = ProfileDirectoryEntry & {
  visibilityRole: FollowerVisibilityRole;
};

export type ProfileSearchVisibilityPayload = {
  isSearchable: boolean;
};

export type ProfileFollowerVisibilityPayload = {
  followerVisibility: FollowerVisibilityRole;
};

export type ProfileBlockMutationPayload = {
  blocked: boolean;
};

export type ProfileFollowMutationPayload = {
  following: boolean;
  isFriend: boolean;
};

export type ProfileMessagePayload = {
  message: ProfileChatMessage;
};

export type ProfileMediaMessageInput = {
  body?: string;
  file: File;
};

export type ProfileChatMessage = {
  id: string;
  senderUserId: string;
  body: string;
  kind: ChatMessageKind;
  metadata: ChatMessageMetadata;
  pinnedAt: string | null;
  createdAt: string;
};

export type ProfileChatPayload = {
  member: ProfileDirectoryEntry;
  messages: ProfileChatMessage[];
};

export type ProfileFollowersPayload = {
  profile: {
    userId: string;
    tag: string;
    displayName: string;
  };
  followers: ProfileFollowerEntry[];
  totalFollowerCount: number;
  hiddenFollowerCount: number;
  isOwnProfile: boolean;
};

export type ProfileFollowingPayload = {
  profile: {
    userId: string;
    tag: string;
    displayName: string;
  };
  following: ProfileDirectoryEntry[];
  totalFollowingCount: number;
  isOwnProfile: boolean;
};
