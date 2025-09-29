const express = require('express');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { auth, authorize } = require('../middleware/auth');
const { userValidation, idValidation } = require('../middleware/validation');

const router = express.Router();

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/users', auth, authorize('admin'), async (req, res) => {
  try {
    const { role, isActive, department } = req.query;
    const filters = {};

    if (role) filters.role = role;
    if (isActive !== undefined) filters.isActive = isActive === 'true';
    if (department) filters.department = department;

    const users = await User.findAll(filters);
    const publicUsers = users.map(user => User.getPublicFields(user));

    res.json({
      success: true,
      data: publicUsers
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /admin/users:
 *   post:
 *     summary: Create new user (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.post('/users', auth, authorize('admin'), userValidation.register, async (req, res) => {
  try {
    const existingUser = await User.findByEmail(req.body.email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    const user = await User.create(req.body);

    if (!user) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create user'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'create',
      'user',
      user.id,
      { email: user.email, role: user.role },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: User.getPublicFields(user)
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /admin/users/{id}:
 *   put:
 *     summary: Update user (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.put('/users/:id', auth, authorize('admin'), idValidation, userValidation.update, async (req, res) => {
  try {
    const existingUser = await User.findById(req.params.id);
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const updatedUser = await User.update(req.params.id, req.body);

    await AuditLog.logUserAction(
      req.user.id,
      'update',
      'user',
      req.params.id,
      { before: existingUser, after: req.body },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: 'User updated successfully',
      data: User.getPublicFields(updatedUser)
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /admin/users/{id}/toggle-status:
 *   put:
 *     summary: Toggle user active status (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.put('/users/:id/toggle-status', auth, authorize('admin'), idValidation, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const updatedUser = await User.update(req.params.id, { isActive: !user.isActive });

    await AuditLog.logUserAction(
      req.user.id,
      'update',
      'user',
      req.params.id,
      { action: 'toggle_status', from: user.isActive, to: !user.isActive },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: `User ${updatedUser.isActive ? 'activated' : 'deactivated'} successfully`,
      data: User.getPublicFields(updatedUser)
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;