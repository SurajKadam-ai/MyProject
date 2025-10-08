const express = require('express');
const JobRequisition = require('../models/JobRequisition');
const AuditLog = require('../models/AuditLog');
const { auth, authorize, checkPermission } = require('../middleware/auth');
const { jobValidation, fileUploadValidation, idValidation, paginationValidation } = require('../middleware/validation');

const router = express.Router();

/**
 * @swagger
 * /jobs:
 *   get:
 *     summary: Get all job requisitions
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, open, on-hold, closed, cancelled]
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *       - in: query
 *         name: hiringManager
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *     responses:
 *       200:
 *         description: Jobs retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/', auth, checkPermission('jobs', 'read'), paginationValidation, async (req, res) => {
  try {
    const {
      jobTitle,
      department,
      location,
      jobType,
      employmentCategory,
      requisitionStatus,
      priority,
      requisitionOwner,
      recruiterAssigned,
      requisitionDateFrom,
      requisitionDateTo,
      expectedJoiningDateFrom,
      expectedJoiningDateTo,
      page = 1,
      limit = 10
    } = req.query;
    const filters = {};

    if (jobTitle) {
      filters.jobTitle = { $regex: jobTitle, $options: 'i' };
    }
    if (department) filters.department = department;
    if (location) filters.location = location;
    if (jobType) filters.jobType = jobType;
    if (employmentCategory) filters.employmentCategory = employmentCategory;
    if (requisitionStatus) filters.requisitionStatus = requisitionStatus;
    if (priority) filters.priority = priority;
    if (requisitionOwner) filters.requisitionOwner = requisitionOwner;
    if (recruiterAssigned) filters.recruiterAssigned = recruiterAssigned;

    if (req.user.role === 'hiring_manager') {
      filters.requisitionOwner = req.user.id;
    }

    let jobs = await JobRequisition.findAll(filters);

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedJobs = jobs.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        jobs: paginatedJobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: jobs.length,
          pages: Math.ceil(jobs.length / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /jobs/{id}:
 *   get:
 *     summary: Get job requisition by ID
 *     tags: [Jobs]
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
 *         description: Job retrieved successfully
 *       404:
 *         description: Job not found
 */
router.get('/:id', auth, checkPermission('jobs', 'read'), idValidation, async (req, res) => {
  try {
    const job = await JobRequisition.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (req.user.role === 'hiring_manager' && job.requisitionOwner !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /jobs:
 *   post:
 *     summary: Create new job requisition
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/JobRequisition'
 *     responses:
 *       201:
 *         description: Job created successfully
 *       400:
 *         description: Validation error
 */
router.post('/', auth, authorize('admin', 'hr_manager'), jobValidation.create, fileUploadValidation.attachments, async (req, res) => {
  try {
    console.log('Creating job with data:', JSON.stringify(req.body, null, 2));

    const jobData = {
      ...req.body,
      createdBy: req.user.id
    };

    const job = await JobRequisition.create(jobData);

    if (!job) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create job'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'create',
      'job',
      job.id,
      jobData,
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: job
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /jobs/{id}:
 *   put:
 *     summary: Update job requisition
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/JobRequisition'
 *     responses:
 *       200:
 *         description: Job updated successfully
 *       404:
 *         description: Job not found
 */
router.put('/:id', auth, checkPermission('jobs', 'update'), idValidation, jobValidation.update, async (req, res) => {
  try {
    const existingJob = await JobRequisition.findById(req.params.id);

    if (!existingJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (req.user.role === 'hiring_manager' && existingJob.requisitionOwner !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (existingJob.requisitionStatus === 'Draft' && existingJob.createdBy !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only creator can edit while Draft'
      });
    }

    if (req.body.requisitionStatus && !await JobRequisition.validateStatusTransition(existingJob.requisitionStatus, req.body.requisitionStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status transition'
      });
    }

    if (req.body.requisitionStatus && req.body.requisitionStatus === 'Approved' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Approval requires HR Admin role'
      });
    }

    const updates = {
      ...req.body,
      updatedBy: req.user.id
    };

    const updatedJob = await JobRequisition.update(req.params.id, updates);

    await AuditLog.logUserAction(
      req.user.id,
      'update',
      'job',
      req.params.id,
      { before: existingJob, after: updates },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: 'Job updated successfully',
      data: updatedJob
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /jobs/{id}:
 *   delete:
 *     summary: Delete job requisition
 *     tags: [Jobs]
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
 *         description: Job deleted successfully
 *       404:
 *         description: Job not found
 */
router.delete('/:id', auth, authorize('admin', 'hr_manager'), idValidation, async (req, res) => {
  try {
    const job = await JobRequisition.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const canDelete = await JobRequisition.canDelete(req.params.id);
    if (!canDelete) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete requisition with mapped candidates'
      });
    }

    const deleted = await JobRequisition.delete(req.params.id);

    if (!deleted) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete job'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'delete',
      'job',
      req.params.id,
      job,
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /jobs/{id}/duplicate:
 *   post:
 *     summary: Duplicate job requisition
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Job duplicated successfully
 *       404:
 *         description: Job not found
 */
router.post('/:id/duplicate', auth, authorize('admin', 'hr_manager'), idValidation, async (req, res) => {
  try {
    const originalJob = await JobRequisition.findById(req.params.id);

    if (!originalJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const { id, createdAt, updatedAt, ...jobData } = originalJob;
    const duplicatedJobData = {
      ...jobData,
      title: `${jobData.title} (Copy)`,
      status: 'draft',
      createdBy: req.user.id
    };

    const duplicatedJob = await JobRequisition.create(duplicatedJobData);

    await AuditLog.logUserAction(
      req.user.id,
      'create',
      'job',
      duplicatedJob.id,
      { duplicatedFrom: req.params.id },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.status(201).json({
      success: true,
      message: 'Job duplicated successfully',
      data: duplicatedJob
    });
  } catch (error) {
    console.error('Duplicate job error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /jobs/public:
 *   get:
 *     summary: Get public job listings
 *     tags: [Jobs]
 *     parameters:
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *       - in: query
 *         name: employmentType
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Public jobs retrieved successfully
 */
router.get('/public', async (req, res) => {
  try {
    const { department, location, jobType, employmentCategory } = req.query;
    const filters = { requisitionStatus: 'Approved' };

    if (department) filters.department = department;
    if (location) filters.location = location;
    if (jobType) filters.jobType = jobType;
    if (employmentCategory) filters.employmentCategory = employmentCategory;

    const jobs = await JobRequisition.findAll(filters);

    const publicJobs = jobs.map(job => ({
      id: job.id,
      jobTitle: job.jobTitle,
      department: job.department,
      jobDescription: job.jobDescription,
      requiredSkills: job.requiredSkills,
      location: job.location,
      jobType: job.jobType,
      employmentCategory: job.employmentCategory,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      experienceRequired: job.experienceRequired,
      expectedJoiningDate: job.expectedJoiningDate,
      createdAt: job.createdAt
    }));

    res.json({
      success: true,
      data: publicJobs
    });
  } catch (error) {
    console.error('Get public jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;