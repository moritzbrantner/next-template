export type AppRole = 'SUPERADMIN' | 'ADMIN' | 'MANAGER' | 'USER';

const roleHierarchy: Record<AppRole, number> = {
  USER: 0,
  MANAGER: 1,
  ADMIN: 2,
  SUPERADMIN: 3,
};

export function hasRole(
  currentRole: AppRole | null | undefined,
  minimumRole: AppRole,
): boolean {
  if (!currentRole) {
    return false;
  }

  return roleHierarchy[currentRole] >= roleHierarchy[minimumRole];
}

export function isAdmin(role: AppRole | null | undefined): boolean {
  return hasRole(role, 'ADMIN');
}

export function isSuperAdmin(role: AppRole | null | undefined): boolean {
  return hasRole(role, 'SUPERADMIN');
}
