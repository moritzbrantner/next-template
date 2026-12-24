import type { AppRole } from './roles';

export const appPermissionKeys = [
  'dashboard.view',
  'account.updateOwnEmail',
  'account.deleteOwn',
  'notifications.readOwn',
  'profile.editOwn',
  'profile.manageOwnImage',
  'profile.manageOwnTags',
  'profile.manageOwnSearchVisibility',
  'profile.manageOwnFollowerVisibility',
  'profile.follow',
  'profile.block',
  'workspace.access',
  'workspace.dataEntry.write',
  'admin.access',
  'admin.content.read',
  'admin.content.edit',
  'admin.reports.read',
  'admin.reports.export',
  'admin.problemReports.read',
  'admin.problemReports.update',
  'admin.users.read',
  'admin.users.notify',
  'admin.users.manageStatus',
  'admin.roles.read',
  'admin.roles.edit',
  'admin.systemSettings.read',
  'admin.systemSettings.edit',
  'admin.dataStudio.read',
  'admin.dataStudio.write',
] as const;

export type AppPermissionKey = (typeof appPermissionKeys)[number];

export type RolePermissionAssignments = Record<
  AppRole,
  readonly AppPermissionKey[]
>;

export const appPermissionMetadata: Record<
  AppPermissionKey,
  {
    label: string;
    description: string;
    category: 'workspace' | 'account' | 'profile' | 'admin';
  }
> = {
  'dashboard.view': {
    label: 'View dashboard',
    description: 'Open standard authenticated workspaces.',
    category: 'workspace',
  },
  'account.updateOwnEmail': {
    label: 'Update own email',
    description: 'Change the signed-in account email address.',
    category: 'account',
  },
  'account.deleteOwn': {
    label: 'Delete own account',
    description: 'Permanently remove the signed-in account.',
    category: 'account',
  },
  'notifications.readOwn': {
    label: 'Read own notifications',
    description: 'Access and mark personal notifications as read.',
    category: 'workspace',
  },
  'profile.editOwn': {
    label: 'Edit own profile',
    description: 'Update profile details such as display name.',
    category: 'profile',
  },
  'profile.manageOwnImage': {
    label: 'Manage own profile image',
    description: 'Upload or remove the signed-in profile image.',
    category: 'profile',
  },
  'profile.manageOwnTags': {
    label: 'Manage own profile tags',
    description: 'Edit personal profile tags.',
    category: 'profile',
  },
  'profile.manageOwnSearchVisibility': {
    label: 'Manage own search visibility',
    description: 'Control whether the profile appears in search results.',
    category: 'profile',
  },
  'profile.manageOwnFollowerVisibility': {
    label: 'Manage own follower visibility',
    description: 'Control who can view follower relationships.',
    category: 'profile',
  },
  'profile.follow': {
    label: 'Follow profiles',
    description: 'Follow and unfollow other user profiles.',
    category: 'profile',
  },
  'profile.block': {
    label: 'Block profiles',
    description: 'Block and unblock other user profiles.',
    category: 'profile',
  },
  'workspace.access': {
    label: 'Access workspace',
    description: 'Open protected workspace surfaces.',
    category: 'workspace',
  },
  'workspace.dataEntry.write': {
    label: 'Write data-entry records',
    description: 'Submit changes through data-entry APIs.',
    category: 'workspace',
  },
  'admin.access': {
    label: 'Access admin workspace',
    description: 'Enter admin-only application areas.',
    category: 'admin',
  },
  'admin.content.read': {
    label: 'Read admin content',
    description: 'View announcement and content administration tools.',
    category: 'admin',
  },
  'admin.content.edit': {
    label: 'Edit admin content',
    description: 'Create, publish, archive, and delete admin-managed content.',
    category: 'admin',
  },
  'admin.reports.read': {
    label: 'Read admin reports',
    description: 'Open reporting dashboards and report detail pages.',
    category: 'admin',
  },
  'admin.reports.export': {
    label: 'Export admin reports',
    description: 'Download report exports from the admin workspace.',
    category: 'admin',
  },
  'admin.problemReports.read': {
    label: 'Read problem reports',
    description: 'Review submitted support and problem reports.',
    category: 'admin',
  },
  'admin.problemReports.update': {
    label: 'Update problem reports',
    description: 'Triage and close submitted support and problem reports.',
    category: 'admin',
  },
  'admin.users.read': {
    label: 'Read admin users',
    description: 'Inspect the user directory and user detail screens.',
    category: 'admin',
  },
  'admin.users.notify': {
    label: 'Send admin notifications',
    description:
      'Send direct, role-based, or broadcast notifications from admin tools.',
    category: 'admin',
  },
  'admin.users.manageStatus': {
    label: 'Manage user status',
    description: 'Disable, reactivate, and clear account lockouts.',
    category: 'admin',
  },
  'admin.roles.read': {
    label: 'Read role permissions',
    description: 'Inspect role-to-permission assignments.',
    category: 'admin',
  },
  'admin.roles.edit': {
    label: 'Edit role permissions',
    description: 'Change role assignments and privileged access mappings.',
    category: 'admin',
  },
  'admin.systemSettings.read': {
    label: 'Read system settings',
    description: 'View site, analytics, and authorization settings.',
    category: 'admin',
  },
  'admin.systemSettings.edit': {
    label: 'Edit system settings',
    description:
      'Update site, analytics, feature flag, and authorization settings.',
    category: 'admin',
  },
  'admin.dataStudio.read': {
    label: 'Read data studio',
    description: 'Open the schema-driven data studio workspace.',
    category: 'admin',
  },
  'admin.dataStudio.write': {
    label: 'Write data studio records',
    description: 'Create records through the data studio API.',
    category: 'admin',
  },
};

function uniquePermissions(permissions: readonly AppPermissionKey[]) {
  return [...new Set(permissions)] as AppPermissionKey[];
}

export const defaultRolePermissionAssignments: RolePermissionAssignments = {
  USER: uniquePermissions([
    'dashboard.view',
    'account.updateOwnEmail',
    'account.deleteOwn',
    'notifications.readOwn',
    'profile.editOwn',
    'profile.manageOwnImage',
    'profile.manageOwnTags',
    'profile.manageOwnSearchVisibility',
    'profile.manageOwnFollowerVisibility',
    'profile.follow',
    'profile.block',
    'workspace.access',
  ]),
  MANAGER: uniquePermissions([
    'dashboard.view',
    'account.updateOwnEmail',
    'account.deleteOwn',
    'notifications.readOwn',
    'profile.editOwn',
    'profile.manageOwnImage',
    'profile.manageOwnTags',
    'profile.manageOwnSearchVisibility',
    'profile.manageOwnFollowerVisibility',
    'profile.follow',
    'profile.block',
    'workspace.access',
  ]),
  ADMIN: uniquePermissions([
    'dashboard.view',
    'account.updateOwnEmail',
    'account.deleteOwn',
    'notifications.readOwn',
    'profile.editOwn',
    'profile.manageOwnImage',
    'profile.manageOwnTags',
    'profile.manageOwnSearchVisibility',
    'profile.manageOwnFollowerVisibility',
    'profile.follow',
    'profile.block',
    'workspace.access',
    'workspace.dataEntry.write',
    'admin.access',
    'admin.content.read',
    'admin.content.edit',
    'admin.reports.read',
    'admin.reports.export',
    'admin.problemReports.read',
    'admin.problemReports.update',
    'admin.users.read',
    'admin.users.notify',
    'admin.roles.read',
    'admin.systemSettings.read',
    'admin.systemSettings.edit',
  ]),
  SUPERADMIN: uniquePermissions([
    'dashboard.view',
    'account.updateOwnEmail',
    'account.deleteOwn',
    'notifications.readOwn',
    'profile.editOwn',
    'profile.manageOwnImage',
    'profile.manageOwnTags',
    'profile.manageOwnSearchVisibility',
    'profile.manageOwnFollowerVisibility',
    'profile.follow',
    'profile.block',
    'workspace.access',
    'workspace.dataEntry.write',
    'admin.access',
    'admin.content.read',
    'admin.content.edit',
    'admin.reports.read',
    'admin.reports.export',
    'admin.problemReports.read',
    'admin.problemReports.update',
    'admin.users.read',
    'admin.users.notify',
    'admin.users.manageStatus',
    'admin.roles.read',
    'admin.roles.edit',
    'admin.systemSettings.read',
    'admin.systemSettings.edit',
    'admin.dataStudio.read',
    'admin.dataStudio.write',
  ]),
};

export function normalizeRolePermissionAssignments(
  input:
    | Partial<Record<AppRole, readonly AppPermissionKey[]>>
    | null
    | undefined,
): RolePermissionAssignments {
  return {
    USER: uniquePermissions(
      (input?.USER ?? defaultRolePermissionAssignments.USER).filter(
        isAppPermissionKey,
      ),
    ),
    MANAGER: uniquePermissions(
      (input?.MANAGER ?? defaultRolePermissionAssignments.MANAGER).filter(
        isAppPermissionKey,
      ),
    ),
    ADMIN: uniquePermissions(
      (input?.ADMIN ?? defaultRolePermissionAssignments.ADMIN).filter(
        isAppPermissionKey,
      ),
    ),
    SUPERADMIN: uniquePermissions(
      (input?.SUPERADMIN ?? defaultRolePermissionAssignments.SUPERADMIN).filter(
        isAppPermissionKey,
      ),
    ),
  };
}

export function isAppPermissionKey(value: unknown): value is AppPermissionKey {
  return (
    typeof value === 'string' &&
    (appPermissionKeys as readonly string[]).includes(value)
  );
}

export function getPermissionsForRole(
  role: AppRole | null | undefined,
  assignments: RolePermissionAssignments = defaultRolePermissionAssignments,
): readonly AppPermissionKey[] {
  if (!role) {
    return [];
  }

  return assignments[role] ?? [];
}
