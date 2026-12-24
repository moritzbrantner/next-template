import { createAccessControl } from 'better-auth/plugins/access';

import {
  defaultRolePermissionAssignments,
  getPermissionsForRole,
  type AppPermissionKey,
  type RolePermissionAssignments,
} from './catalog';
import type { AppRole } from './roles';

type BusinessAction =
  | 'viewDashboard'
  | 'updateOwnAccountEmail'
  | 'deleteOwnAccount'
  | 'readOwnNotifications'
  | 'editOwnProfile'
  | 'manageOwnProfileImage'
  | 'manageOwnProfileTags'
  | 'manageOwnSearchVisibility'
  | 'manageOwnFollowerVisibility'
  | 'followProfiles'
  | 'blockProfiles'
  | 'accessDataEntryWorkspace'
  | 'writeDataEntryRecords'
  | 'accessAdminArea'
  | 'readAdminContent'
  | 'editAdminContent'
  | 'viewReports'
  | 'exportReports'
  | 'readProblemReports'
  | 'updateProblemReports'
  | 'manageUsers'
  | 'notifyUsers'
  | 'manageUserStatus'
  | 'readRoleSettings'
  | 'manageRoles'
  | 'readSystemSettings'
  | 'manageSystemSettings'
  | 'readDataStudio'
  | 'writeDataStudio';

const appAccessControl = createAccessControl({
  dashboard: ['view'],
  account: ['updateEmail', 'delete'],
  notification: ['readOwn'],
  profile: ['update'],
  profileImage: ['update'],
  profileTag: ['update'],
  profileSearchVisibility: ['update'],
  profileFollowerVisibility: ['update'],
  profileFollow: ['create'],
  profileBlock: ['create'],
  workspace: ['access'],
  dataEntry: ['write'],
  admin: ['access'],
  adminContent: ['read', 'edit'],
  reports: ['view'],
  reportExport: ['export'],
  problemReports: ['read', 'update'],
  users: ['manage'],
  userNotification: ['send'],
  userStatus: ['manage'],
  roleAssignments: ['read', 'edit'],
  system: ['manage'],
  systemSettings: ['read', 'edit'],
  dataStudio: ['read', 'write'],
});

const baseUserPermissions = {
  USER: appAccessControl.newRole({
    dashboard: ['view'],
    account: ['updateEmail', 'delete'],
    notification: ['readOwn'],
    profile: ['update'],
    profileImage: ['update'],
    profileTag: ['update'],
    profileSearchVisibility: ['update'],
    profileFollowerVisibility: ['update'],
    profileFollow: ['create'],
    profileBlock: ['create'],
    workspace: ['access'],
  }),
  MANAGER: appAccessControl.newRole({
    dashboard: ['view'],
    account: ['updateEmail', 'delete'],
    notification: ['readOwn'],
    profile: ['update'],
    profileImage: ['update'],
    profileTag: ['update'],
    profileSearchVisibility: ['update'],
    profileFollowerVisibility: ['update'],
    profileFollow: ['create'],
    profileBlock: ['create'],
    workspace: ['access'],
  }),
  ADMIN: appAccessControl.newRole({
    dashboard: ['view'],
    account: ['updateEmail', 'delete'],
    notification: ['readOwn'],
    profile: ['update'],
    profileImage: ['update'],
    profileTag: ['update'],
    profileSearchVisibility: ['update'],
    profileFollowerVisibility: ['update'],
    profileFollow: ['create'],
    profileBlock: ['create'],
    workspace: ['access'],
    dataEntry: ['write'],
    admin: ['access'],
    adminContent: ['read', 'edit'],
    reports: ['view'],
    reportExport: ['export'],
    problemReports: ['read', 'update'],
    users: ['manage'],
    userNotification: ['send'],
    roleAssignments: ['read'],
    system: ['manage'],
    systemSettings: ['read', 'edit'],
  }),
  SUPERADMIN: appAccessControl.newRole({
    dashboard: ['view'],
    account: ['updateEmail', 'delete'],
    notification: ['readOwn'],
    profile: ['update'],
    profileImage: ['update'],
    profileTag: ['update'],
    profileSearchVisibility: ['update'],
    profileFollowerVisibility: ['update'],
    profileFollow: ['create'],
    profileBlock: ['create'],
    workspace: ['access'],
    dataEntry: ['write'],
    admin: ['access'],
    adminContent: ['read', 'edit'],
    reports: ['view'],
    reportExport: ['export'],
    problemReports: ['read', 'update'],
    users: ['manage'],
    userNotification: ['send'],
    userStatus: ['manage'],
    roleAssignments: ['read', 'edit'],
    system: ['manage'],
    systemSettings: ['read', 'edit'],
    dataStudio: ['read', 'write'],
  }),
} as const;

type AccessControlRole = (typeof baseUserPermissions)['SUPERADMIN'];

type PermissionRequest = Parameters<AccessControlRole['authorize']>[0];

const actionPermissions: Record<BusinessAction, PermissionRequest> = {
  viewDashboard: {
    dashboard: ['view'],
  },
  updateOwnAccountEmail: {
    account: ['updateEmail'],
  },
  deleteOwnAccount: {
    account: ['delete'],
  },
  readOwnNotifications: {
    notification: ['readOwn'],
  },
  editOwnProfile: {
    profile: ['update'],
  },
  manageOwnProfileImage: {
    profileImage: ['update'],
  },
  manageOwnProfileTags: {
    profileTag: ['update'],
  },
  manageOwnSearchVisibility: {
    profileSearchVisibility: ['update'],
  },
  manageOwnFollowerVisibility: {
    profileFollowerVisibility: ['update'],
  },
  followProfiles: {
    profileFollow: ['create'],
  },
  blockProfiles: {
    profileBlock: ['create'],
  },
  accessDataEntryWorkspace: {
    workspace: ['access'],
  },
  writeDataEntryRecords: {
    dataEntry: ['write'],
  },
  accessAdminArea: {
    admin: ['access'],
  },
  readAdminContent: {
    adminContent: ['read'],
  },
  editAdminContent: {
    adminContent: ['edit'],
  },
  viewReports: {
    reports: ['view'],
  },
  exportReports: {
    reportExport: ['export'],
  },
  readProblemReports: {
    problemReports: ['read'],
  },
  updateProblemReports: {
    problemReports: ['update'],
  },
  manageUsers: {
    users: ['manage'],
  },
  notifyUsers: {
    userNotification: ['send'],
  },
  manageUserStatus: {
    userStatus: ['manage'],
  },
  readRoleSettings: {
    roleAssignments: ['read'],
  },
  readSystemSettings: {
    systemSettings: ['read'],
  },
  manageSystemSettings: {
    systemSettings: ['edit'],
  },
  manageRoles: {
    roleAssignments: ['edit'],
  },
  readDataStudio: {
    dataStudio: ['read'],
  },
  writeDataStudio: {
    dataStudio: ['write'],
  },
};

const permissionActionMap: Record<AppPermissionKey, BusinessAction> = {
  'dashboard.view': 'viewDashboard',
  'account.updateOwnEmail': 'updateOwnAccountEmail',
  'account.deleteOwn': 'deleteOwnAccount',
  'notifications.readOwn': 'readOwnNotifications',
  'profile.editOwn': 'editOwnProfile',
  'profile.manageOwnImage': 'manageOwnProfileImage',
  'profile.manageOwnTags': 'manageOwnProfileTags',
  'profile.manageOwnSearchVisibility': 'manageOwnSearchVisibility',
  'profile.manageOwnFollowerVisibility': 'manageOwnFollowerVisibility',
  'profile.follow': 'followProfiles',
  'profile.block': 'blockProfiles',
  'workspace.access': 'accessDataEntryWorkspace',
  'workspace.dataEntry.write': 'writeDataEntryRecords',
  'admin.access': 'accessAdminArea',
  'admin.content.read': 'readAdminContent',
  'admin.content.edit': 'editAdminContent',
  'admin.reports.read': 'viewReports',
  'admin.reports.export': 'exportReports',
  'admin.problemReports.read': 'readProblemReports',
  'admin.problemReports.update': 'updateProblemReports',
  'admin.users.read': 'manageUsers',
  'admin.users.notify': 'notifyUsers',
  'admin.users.manageStatus': 'manageUserStatus',
  'admin.roles.read': 'readRoleSettings',
  'admin.roles.edit': 'manageRoles',
  'admin.systemSettings.read': 'readSystemSettings',
  'admin.systemSettings.edit': 'manageSystemSettings',
  'admin.dataStudio.read': 'readDataStudio',
  'admin.dataStudio.write': 'writeDataStudio',
};

function canPerform(
  role: AppRole | null | undefined,
  action: BusinessAction,
): boolean {
  if (!role) {
    return false;
  }

  return (baseUserPermissions[role] as AccessControlRole).authorize(
    actionPermissions[action],
  ).success;
}

export function hasPermission(
  role: AppRole | null | undefined,
  permission: AppPermissionKey,
  assignments: RolePermissionAssignments = defaultRolePermissionAssignments,
): boolean {
  if (!role) {
    return false;
  }

  const permissions = getPermissionsForRole(role, assignments);

  if (!permissions.includes(permission)) {
    return false;
  }

  return canPerform(role, permissionActionMap[permission]);
}

export function canViewDashboard(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'dashboard.view');
}

export function canUpdateOwnAccountEmail(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'account.updateOwnEmail');
}

export function canDeleteOwnAccount(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'account.deleteOwn');
}

export function canReadOwnNotifications(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'notifications.readOwn');
}

export function canEditOwnProfile(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'profile.editOwn');
}

export function canManageOwnProfileImage(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'profile.manageOwnImage');
}

export function canManageOwnProfileTags(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'profile.manageOwnTags');
}

export function canManageOwnSearchVisibility(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'profile.manageOwnSearchVisibility');
}

export function canManageOwnFollowerVisibility(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'profile.manageOwnFollowerVisibility');
}

export function canFollowProfiles(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'profile.follow');
}

export function canBlockProfiles(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'profile.block');
}

export function canViewReports(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.reports.read');
}

export function canExportReports(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.reports.export');
}

export function canAccessDataEntryWorkspace(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'admin.dataStudio.read');
}

export function canWriteDataEntryRecords(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'workspace.dataEntry.write');
}

export function canAccessAdminArea(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.access');
}

export function canReadAdminContent(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.content.read');
}

export function canEditAdminContent(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.content.edit');
}

export function canManageUsers(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.users.read');
}

export function canNotifyUsers(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.users.notify');
}

export function canReadRoleSettings(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.roles.read');
}

export function canManageSystemSettings(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'admin.systemSettings.edit');
}

export function canReadSystemSettings(
  role: AppRole | null | undefined,
): boolean {
  return hasPermission(role, 'admin.systemSettings.read');
}

export function canManageRoles(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.roles.edit');
}

export function canReadDataStudio(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.dataStudio.read');
}

export function canWriteDataStudio(role: AppRole | null | undefined): boolean {
  return hasPermission(role, 'admin.dataStudio.write');
}

export function forbidUnless(
  condition: unknown,
  message = 'Forbidden',
): asserts condition {
  if (!condition) {
    const error = new Error(message) as Error & { status: 403 };
    error.name = 'AuthorizationError';
    error.status = 403;
    throw error;
  }
}
