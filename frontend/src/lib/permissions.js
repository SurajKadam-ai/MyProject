// Role-based permissions for the ATS system
export const ROLES = {
  ADMIN: 'admin',
  HR_MANAGER: 'hr_manager',
  RECRUITER: 'recruiter',
  INTERVIEWER: 'interviewer',
  HIRING_MANAGER: 'hiring_manager'
}

export const PERMISSIONS = {
  REPORTS_VIEW_ALL: 'reports:view_all',
  REPORTS_VIEW_DEPARTMENT: 'reports:view_department',
  REPORTS_VIEW_OWN: 'reports:view_own',
  REPORTS_EXPORT: 'reports:export',
  CANDIDATES_VIEW_ALL: 'candidates:view_all',
  CANDIDATES_VIEW_DEPARTMENT: 'candidates:view_department',
  APPLICATIONS_VIEW_ALL: 'applications:view_all',
  APPLICATIONS_VIEW_DEPARTMENT: 'applications:view_department',
  INTERVIEWS_VIEW_ALL: 'interviews:view_all',
  INTERVIEWS_VIEW_OWN: 'interviews:view_own'
}

// Define role permissions
const rolePermissions = {
  [ROLES.ADMIN]: [
    PERMISSIONS.REPORTS_VIEW_ALL,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.CANDIDATES_VIEW_ALL,
    PERMISSIONS.APPLICATIONS_VIEW_ALL,
    PERMISSIONS.INTERVIEWS_VIEW_ALL
  ],
  [ROLES.HR_MANAGER]: [
    PERMISSIONS.REPORTS_VIEW_ALL,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.CANDIDATES_VIEW_ALL,
    PERMISSIONS.APPLICATIONS_VIEW_ALL,
    PERMISSIONS.INTERVIEWS_VIEW_ALL
  ],
  [ROLES.RECRUITER]: [
    PERMISSIONS.REPORTS_VIEW_DEPARTMENT,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.CANDIDATES_VIEW_DEPARTMENT,
    PERMISSIONS.APPLICATIONS_VIEW_DEPARTMENT,
    PERMISSIONS.INTERVIEWS_VIEW_ALL
  ],
  [ROLES.HIRING_MANAGER]: [
    PERMISSIONS.REPORTS_VIEW_DEPARTMENT,
    PERMISSIONS.CANDIDATES_VIEW_DEPARTMENT,
    PERMISSIONS.APPLICATIONS_VIEW_DEPARTMENT,
    PERMISSIONS.INTERVIEWS_VIEW_ALL
  ],
  [ROLES.INTERVIEWER]: [
    PERMISSIONS.REPORTS_VIEW_OWN,
    PERMISSIONS.INTERVIEWS_VIEW_OWN
  ]
}

/**
 * Check if a user has a specific permission
 * @param {Object} user - User object with role and id
 * @param {string} permission - Permission to check
 * @returns {boolean} - Whether user has permission
 */
export const hasPermission = (user, permission) => {
  if (!user || !user.role) return false

  const userPermissions = rolePermissions[user.role] || []
  return userPermissions.includes(permission)
}

/**
 * Check if user can view all reports across departments
 * @param {Object} user - User object
 * @returns {boolean}
 */
export const canViewAllReports = (user) => {
  return hasPermission(user, PERMISSIONS.REPORTS_VIEW_ALL)
}

/**
 * Check if user can view department-level reports
 * @param {Object} user - User object
 * @returns {boolean}
 */
export const canViewDepartmentReports = (user) => {
  return hasPermission(user, PERMISSIONS.REPORTS_VIEW_DEPARTMENT) ||
         hasPermission(user, PERMISSIONS.REPORTS_VIEW_ALL)
}

/**
 * Check if user can export reports
 * @param {Object} user - User object
 * @returns {boolean}
 */
export const canExportReports = (user) => {
  return hasPermission(user, PERMISSIONS.REPORTS_EXPORT)
}

/**
 * Get reports access level for user
 * @param {Object} user - User object
 * @returns {string} - 'all', 'department', 'own', or 'none'
 */
export const getReportsAccessLevel = (user) => {
  if (canViewAllReports(user)) return 'all'
  if (canViewDepartmentReports(user)) return 'department'
  if (hasPermission(user, PERMISSIONS.REPORTS_VIEW_OWN)) return 'own'
  return 'none'
}

/**
 * Get user's data filters based on role
 * @param {Object} user - User object
 * @returns {Object} - Filter parameters for API calls
 */
export const getUserDataFilters = (user) => {
  const accessLevel = getReportsAccessLevel(user)

  switch (accessLevel) {
    case 'all':
      return {} // No filters - can see all data

    case 'department':
      return {
        department: user.department
      }

    case 'own':
      return {
        userId: user.id,
        department: user.department
      }

    default:
      return {
        restrictAll: true // Restrict all data
      }
  }
}