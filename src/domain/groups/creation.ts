import {
  failure,
  success,
  type ServiceResult,
} from '@/src/domain/shared/result';

import type { GroupError, GroupSummary, GroupVisibility } from './contracts';
import { getGroupUseCaseDeps, type GroupUseCaseDeps } from './deps';
import { buildGroupSummary } from './summaries';

const GROUP_NAME_MIN_LENGTH = 2;

const GROUP_NAME_MAX_LENGTH = 80;

const GROUP_DESCRIPTION_MAX_LENGTH = 500;

function normalizeGroupName(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}

function normalizeGroupDescription(value: string | null | undefined) {
  const description = value?.trim().replace(/\s+/g, ' ') ?? '';
  return description || null;
}

function normalizeGroupVisibility(
  value: GroupVisibility | null | undefined,
): GroupVisibility {
  return value === 'PUBLIC' ? 'PUBLIC' : 'PRIVATE';
}

function validateGroupInput(
  name: string,
  description: string | null,
): GroupError | null {
  if (name.length < GROUP_NAME_MIN_LENGTH) {
    return {
      code: 'VALIDATION_ERROR',
      message: `Group names must be at least ${GROUP_NAME_MIN_LENGTH} characters.`,
    };
  }

  if (name.length > GROUP_NAME_MAX_LENGTH) {
    return {
      code: 'VALIDATION_ERROR',
      message: `Group names must be ${GROUP_NAME_MAX_LENGTH} characters or fewer.`,
    };
  }

  if ((description?.length ?? 0) > GROUP_DESCRIPTION_MAX_LENGTH) {
    return {
      code: 'VALIDATION_ERROR',
      message: `Group descriptions must be ${GROUP_DESCRIPTION_MAX_LENGTH} characters or fewer.`,
    };
  }

  return null;
}

export async function createGroupUseCase(
  actorUserId: string,
  input: {
    name: string;
    description?: string | null;
    visibility?: GroupVisibility | null;
  },
  deps: GroupUseCaseDeps = getGroupUseCaseDeps(),
): Promise<ServiceResult<GroupSummary, GroupError>> {
  const actor = await deps.findUserById(actorUserId);

  if (!actor) {
    return failure({
      code: 'NOT_FOUND',
      message: 'User account was not found.',
    });
  }

  const name = normalizeGroupName(input.name);
  const description = normalizeGroupDescription(input.description);
  const visibility = normalizeGroupVisibility(input.visibility);
  const validationError = validateGroupInput(name, description);

  if (validationError) {
    return failure(validationError);
  }

  const group = await deps.createGroupWithOwner({
    id: crypto.randomUUID(),
    name,
    description,
    visibility,
    ownerId: actorUserId,
  });

  return success(await buildGroupSummary(group, 'OWNER', deps));
}
