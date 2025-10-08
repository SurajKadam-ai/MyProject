const db = require('../config/database');

/**
 * HRIS Integration Module
 * Simulates integration with external HRIS system for employee and department data
 * In production, this would connect to actual HRIS API
 */

class HRISIntegration {
  /**
   * Get all active departments from HRIS
   * In production: API call to HRIS system
   */
  static async getDepartments() {
    // Simulated HRIS department data
    // In production, this would fetch from HRIS API
    const departments = [
      { id: 'dept-001', name: 'Engineering', code: 'ENG', isActive: true },
      { id: 'dept-002', name: 'Human Resources', code: 'HR', isActive: true },
      { id: 'dept-003', name: 'Finance', code: 'FIN', isActive: true },
      { id: 'dept-004', name: 'Sales', code: 'SALES', isActive: true },
      { id: 'dept-005', name: 'Marketing', code: 'MKT', isActive: true },
      { id: 'dept-006', name: 'Operations', code: 'OPS', isActive: true },
      { id: 'dept-007', name: 'Product', code: 'PROD', isActive: true },
      { id: 'dept-008', name: 'IT', code: 'IT', isActive: true },
      { id: 'dept-009', name: 'Legal', code: 'LEGAL', isActive: true },
      { id: 'dept-010', name: 'Customer Success', code: 'CS', isActive: true }
    ];

    return departments.filter(dept => dept.isActive);
  }

  /**
   * Get active employees from HRIS (for requisition owner, recruiter selection)
   */
  static async getActiveEmployees(filters = {}) {
    const { role, department } = filters;
    const users = await db.find('users', { isActive: true });

    let filteredUsers = users;

    if (role) {
      filteredUsers = filteredUsers.filter(u => u.role === role);
    }

    if (department) {
      filteredUsers = filteredUsers.filter(u => u.department === department);
    }

    return filteredUsers.map(user => ({
      id: user.id,
      employeeId: user.id, // In production, this would be HRIS employee ID
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      email: user.email,
      department: user.department,
      role: user.role,
      isActive: user.isActive
    }));
  }

  /**
   * Get hiring managers from HRIS
   */
  static async getHiringManagers() {
    return this.getActiveEmployees({ role: 'hiring_manager' });
  }

  /**
   * Get recruiters from HRIS
   */
  static async getRecruiters() {
    const hrManagers = await this.getActiveEmployees({ role: 'hr_manager' });
    const recruiters = await this.getActiveEmployees({ role: 'recruiter' });
    return [...hrManagers, ...recruiters];
  }

  /**
   * Get interviewers from HRIS
   */
  static async getInterviewers() {
    return this.getActiveEmployees({ role: 'interviewer' });
  }

  /**
   * Validate if user is an active employee
   */
  static async validateEmployee(userId) {
    const user = await db.findById('users', userId);
    return user && user.isActive;
  }

  /**
   * Get employee details by ID
   */
  static async getEmployeeById(employeeId) {
    const user = await db.findById('users', employeeId);
    if (!user) return null;

    return {
      id: user.id,
      employeeId: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      email: user.email,
      department: user.department,
      role: user.role,
      isActive: user.isActive
    };
  }

  /**
   * Sync department from HRIS to local database
   * This would be called periodically or via webhook in production
   */
  static async syncDepartments() {
    const departments = await this.getDepartments();
    // In a real implementation, you would sync this to a local departments table
    console.log(`Synced ${departments.length} departments from HRIS`);
    return departments;
  }

  /**
   * Sync employees from HRIS to local database
   * This would be called periodically or via webhook in production
   */
  static async syncEmployees() {
    // In production, this would fetch from HRIS API and update local users table
    const employees = await this.getActiveEmployees();
    console.log(`Synced ${employees.length} employees from HRIS`);
    return employees;
  }

  /**
   * Check if department exists in HRIS
   */
  static async validateDepartment(departmentName) {
    const departments = await this.getDepartments();
    return departments.some(dept => dept.name === departmentName);
  }

  /**
   * Get department by name
   */
  static async getDepartmentByName(departmentName) {
    const departments = await this.getDepartments();
    return departments.find(dept => dept.name === departmentName);
  }

  /**
   * Get employees by department
   */
  static async getEmployeesByDepartment(departmentName) {
    return this.getActiveEmployees({ department: departmentName });
  }
}

module.exports = HRISIntegration;
