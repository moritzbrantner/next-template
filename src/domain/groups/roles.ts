import type { GroupMemberRole } from './contracts';

export function isGroupAdmin(role: GroupMemberRole | null | undefined) {
  return role === 'OWNER' || role === 'ADMIN';
}
