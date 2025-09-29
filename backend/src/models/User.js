const db = require('../config/database');
const bcrypt = require('bcryptjs');

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - email
 *         - password
 *         - firstName
 *         - lastName
 *         - role
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated unique identifier
 *         email:
 *           type: string
 *           format: email
 *           description: User's email address
 *         password:
 *           type: string
 *           description: Hashed password
 *         firstName:
 *           type: string
 *           description: User's first name
 *         lastName:
 *           type: string
 *           description: User's last name
 *         role:
 *           type: string
 *           enum: [admin, hr_manager, recruiter, interviewer, hiring_manager]
 *           description: User's role in the system
 *         department:
 *           type: string
 *           description: User's department
 *         isActive:
 *           type: boolean
 *           default: true
 *           description: Whether the user account is active
 *         lastLogin:
 *           type: string
 *           format: date-time
 *           description: Last login timestamp
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

class User {
  static async create(userData) {
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    const user = {
      email: userData.email,
      password: hashedPassword,
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: userData.role,
      department: userData.department || null,
      isActive: userData.isActive !== undefined ? userData.isActive : true,
      lastLogin: null
    };

    return await db.create('users', user);
  }

  static async findByEmail(email) {
    return await db.findOne('users', { email });
  }

  static async findById(id) {
    return await db.findById('users', id);
  }

  static async findAll(filters = {}) {
    return await db.find('users', filters);
  }

  static async update(id, updates) {
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 12);
    }
    return await db.update('users', id, updates);
  }

  static async delete(id) {
    return await db.delete('users', id);
  }

  static async comparePassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  static async updateLastLogin(id) {
    return await db.update('users', id, { lastLogin: new Date() });
  }

  static getPublicFields(user) {
    const { password, ...publicUser } = user;
    return publicUser;
  }
}

module.exports = User;