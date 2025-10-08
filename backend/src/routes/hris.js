const express = require('express');
const HRISIntegration = require('../models/HRISIntegration');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /hris/departments:
 *   get:
 *     summary: Get all departments from HRIS
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Departments retrieved successfully
 */
router.get('/departments', auth, async (req, res) => {
  try {
    const departments = await HRISIntegration.getDepartments();

    res.json({
      success: true,
      data: departments
    });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /hris/employees:
 *   get:
 *     summary: Get active employees from HRIS
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employees retrieved successfully
 */
router.get('/employees', auth, async (req, res) => {
  try {
    const { role, department } = req.query;
    const employees = await HRISIntegration.getActiveEmployees({ role, department });

    res.json({
      success: true,
      data: employees
    });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /hris/employees/{id}:
 *   get:
 *     summary: Get employee by ID
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employee retrieved successfully
 *       404:
 *         description: Employee not found
 */
router.get('/employees/:id', auth, async (req, res) => {
  try {
    const employee = await HRISIntegration.getEmployeeById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      data: employee
    });
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /hris/hiring-managers:
 *   get:
 *     summary: Get hiring managers from HRIS
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Hiring managers retrieved successfully
 */
router.get('/hiring-managers', auth, async (req, res) => {
  try {
    const hiringManagers = await HRISIntegration.getHiringManagers();

    res.json({
      success: true,
      data: hiringManagers
    });
  } catch (error) {
    console.error('Get hiring managers error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /hris/recruiters:
 *   get:
 *     summary: Get recruiters from HRIS
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recruiters retrieved successfully
 */
router.get('/recruiters', auth, async (req, res) => {
  try {
    const recruiters = await HRISIntegration.getRecruiters();

    res.json({
      success: true,
      data: recruiters
    });
  } catch (error) {
    console.error('Get recruiters error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /hris/interviewers:
 *   get:
 *     summary: Get interviewers from HRIS
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interviewers retrieved successfully
 */
router.get('/interviewers', auth, async (req, res) => {
  try {
    const interviewers = await HRISIntegration.getInterviewers();

    res.json({
      success: true,
      data: interviewers
    });
  } catch (error) {
    console.error('Get interviewers error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /hris/validate/employee/{id}:
 *   get:
 *     summary: Validate if employee is active
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Validation result
 */
router.get('/validate/employee/:id', auth, async (req, res) => {
  try {
    const isValid = await HRISIntegration.validateEmployee(req.params.id);

    res.json({
      success: true,
      data: {
        employeeId: req.params.id,
        isValid,
        isActive: isValid
      }
    });
  } catch (error) {
    console.error('Validate employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /hris/validate/department:
 *   post:
 *     summary: Validate if department exists in HRIS
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               department:
 *                 type: string
 *     responses:
 *       200:
 *         description: Validation result
 */
router.post('/validate/department', auth, async (req, res) => {
  try {
    const { department } = req.body;

    if (!department) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required'
      });
    }

    const isValid = await HRISIntegration.validateDepartment(department);

    res.json({
      success: true,
      data: {
        department,
        isValid
      }
    });
  } catch (error) {
    console.error('Validate department error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /hris/sync/departments:
 *   post:
 *     summary: Sync departments from HRIS
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sync completed successfully
 */
router.post('/sync/departments', auth, authorize('admin', 'hr_manager'), async (req, res) => {
  try {
    const departments = await HRISIntegration.syncDepartments();

    res.json({
      success: true,
      message: 'Departments synced successfully',
      data: {
        count: departments.length,
        departments
      }
    });
  } catch (error) {
    console.error('Sync departments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /hris/sync/employees:
 *   post:
 *     summary: Sync employees from HRIS
 *     tags: [HRIS]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sync completed successfully
 */
router.post('/sync/employees', auth, authorize('admin', 'hr_manager'), async (req, res) => {
  try {
    const employees = await HRISIntegration.syncEmployees();

    res.json({
      success: true,
      message: 'Employees synced successfully',
      data: {
        count: employees.length
      }
    });
  } catch (error) {
    console.error('Sync employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
