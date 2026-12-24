import {
  failure,
  success,
  type ServiceResult,
} from '@/src/domain/shared/result';

import type {
  ProfileDirectoryEntry,
  ProfileError,
  ProfileFollowMutationPayload,
  ProfileSearchEntry,
} from './contracts';
import {
  getProfileUseCaseDeps,
  type ProfileSearchUserRecord,
  type ProfileUseCaseDeps,
} from './deps';
import { toProfileDirectoryEntry } from './directory-entry';

const SEARCH_QUERY_MAX_LENGTH = 80;

function toProfileSearchEntry(
  user: ProfileSearchUserRecord,
): ProfileSearchEntry {
  const isFollowing = Boolean(user.isFollowing);
  const followsViewer = Boolean(user.followsViewer);

  return {
    ...toProfileDirectoryEntry(user),
    followerCount: user.followerCount ?? 0,
    isFollowing,
    followsViewer,
    isFriend: isFollowing && followsViewer,
  };
}

async function updateFollowRelationship(
  actorUserId: string,
  targetUserId: string,
  shouldFollow: boolean,
  deps: ProfileUseCaseDeps = getProfileUseCaseDeps(),
): Promise<ServiceResult<ProfileFollowMutationPayload, ProfileError>> {
  if (actorUserId === targetUserId) {
    return failure({
      code: 'VALIDATION_ERROR',
      message: 'You cannot follow your own profile.',
    });
  }

  const targetUser = await deps.findUserById(targetUserId);

  if (!targetUser) {
    return failure({
      code: 'NOT_FOUND',
      message: 'User account was not found.',
    });
  }

  if (shouldFollow) {
    const blockState = await deps.getBlockRelationshipState(
      actorUserId,
      targetUserId,
    );

    if (blockState.isBlockedByViewer) {
      return failure({
        code: 'FORBIDDEN',
        message: 'Unblock this user before following them.',
      });
    }

    if (blockState.hasBlockedViewer) {
      return failure({
        code: 'FORBIDDEN',
        message: 'You cannot follow this user.',
      });
    }
  }

  if (shouldFollow) {
    await deps.createFollowRelationship(actorUserId, targetUserId);
    return success({
      following: true,
      isFriend: await deps.hasFollowRelationship(targetUserId, actorUserId),
    });
  }

  await deps.deleteFollowRelationship(actorUserId, targetUserId);
  return success({ following: false, isFriend: false });
}

export function followUserUseCase(
  actorUserId: string,
  targetUserId: string,
  deps?: ProfileUseCaseDeps,
) {
  return updateFollowRelationship(actorUserId, targetUserId, true, deps);
}

export function unfollowUserUseCase(
  actorUserId: string,
  targetUserId: string,
  deps?: ProfileUseCaseDeps,
) {
  return updateFollowRelationship(actorUserId, targetUserId, false, deps);
}

export async function listFollowingProfilesUseCase(
  userId: string,
  deps: ProfileUseCaseDeps = getProfileUseCaseDeps(),
): Promise<ServiceResult<{ profiles: ProfileDirectoryEntry[] }, ProfileError>> {
  const user = await deps.findUserById(userId);

  if (!user) {
    return failure({
      code: 'NOT_FOUND',
      message: 'User account was not found.',
    });
  }

  const profiles = await deps.listFollowingUsers(userId);

  return success({
    profiles: profiles.map(toProfileDirectoryEntry),
  });
}

export async function listFriendProfilesUseCase(
  userId: string,
  deps: ProfileUseCaseDeps = getProfileUseCaseDeps(),
): Promise<ServiceResult<{ profiles: ProfileDirectoryEntry[] }, ProfileError>> {
  const user = await deps.findUserById(userId);

  if (!user) {
    return failure({
      code: 'NOT_FOUND',
      message: 'User account was not found.',
    });
  }

  const profiles = await deps.listFriendUsers(userId);

  return success({
    profiles: profiles.map(toProfileDirectoryEntry),
  });
}

export async function searchUsersToFollowUseCase(
  userId: string,
  rawQuery: string,
  deps: ProfileUseCaseDeps = getProfileUseCaseDeps(),
): Promise<ServiceResult<{ profiles: ProfileSearchEntry[] }, ProfileError>> {
  const user = await deps.findUserById(userId);

  if (!user) {
    return failure({
      code: 'NOT_FOUND',
      message: 'User account was not found.',
    });
  }

  const query = rawQuery.trim();

  if (query.length > SEARCH_QUERY_MAX_LENGTH) {
    return failure({
      code: 'VALIDATION_ERROR',
      message: `Search must be ${SEARCH_QUERY_MAX_LENGTH} characters or fewer.`,
    });
  }

  const profiles = await deps.searchUsersToFollow(userId, query);

  return success({
    profiles: profiles.map(toProfileSearchEntry),
  });
}
