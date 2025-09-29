const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const JobRequisition = require('../models/JobRequisition');
const AuditLog = require('../models/AuditLog');
const { auth, authorize } = require('../middleware/auth');
const {
  createJobRequisitionValidation,
  updateJobRequisitionValidation,
  statusUpdateValidation,
  fileValidation,
  validateResult
} = require('../middleware/jobRequisitionValidation');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/job-requisitions');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
    files: 10 // Max 10 files
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOCX, or TXT files are allowed.'), false);
    }
  }
});

/**
 * @swagger
 * /api/v1/job-requisitions:
 *   get:
 *     summary: Get all job requisitions with filters
 *     tags: [Job Requisitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: jobTitle
 *         schema:
 *           type: string
 *         description: Filter by job title
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *         description: Filter by department
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *         description: Filter by location
 *       - in: query
 *         name: jobType
 *         schema:
 *           type: string
 *         description: Filter by job type
 *       - in: query
 *         name: employmentCategory
 *         schema:
 *           type: string
 *         description: Filter by employment category
 *       - in: query
 *         name: requisitionStatus
 *         schema:
 *           type: string
 *         description: Filter by status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *         description: Filter by priority
 *     responses:
 *       200:
 *         description: List of job requisitions
 *       500:
 *         description: Server error
 */
router.get('/', auth, async (req, res) => {
  try {
    const filters = req.query;
    const jobRequisitions = await JobRequisition.findWithFilters(filters);

    res.json({
      success: true,
      data: jobRequisitions
    });
  } catch (error) {
    console.error('Error fetching job requisitions:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /api/v1/job-requisitions/{id}:
 *   get:
 *     summary: Get a specific job requisition
 *     tags: [Job Requisitions]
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
 *         description: Job requisition details
 *       404:
 *         description: Job requisition not found
 *       500:
 *         description: Server error
 */
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const jobRequisition = await JobRequisition.findById(id);

    if (!jobRequisition) {
      return res.status(404).json({
        success: false,
        message: 'Job requisition not found'
      });
    }

    // Parse attachments if they exist
    if (jobRequisition.attachments && typeof jobRequisition.attachments === 'string') {
      jobRequisition.attachments = JSON.parse(jobRequisition.attachments);
    }

    res.json({
      success: true,
      data: jobRequisition
    });
  } catch (error) {
    console.error('Error fetching job requisition:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /api/v1/job-requisitions:
 *   post:
 *     summary: Create a new job requisition
 *     tags: [Job Requisitions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - jobTitle
 *               - department
 *               - requisitionOwner
 *               - jobType
 *               - employmentCategory
 *               - location
 *               - numberOfPositions
 *               - jobDescription
 *               - requiredSkills
 *               - experienceRequired
 *               - priority
 *             properties:
 *               jobTitle:
 *                 type: string
 *               department:
 *                 type: string
 *               requisitionOwner:
 *                 type: string
 *               jobType:
 *                 type: string
 *               employmentCategory:
 *                 type: string
 *               location:
 *                 type: string
 *               numberOfPositions:
 *                 type: integer
 *               jobDescription:
 *                 type: string
 *               requiredSkills:
 *                 type: string
 *               experienceRequired:
 *                 type: integer
 *               priority:
 *                 type: string
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Job requisition created successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
router.post('/',
  auth,
  upload.array('attachments', 10),
  fileValidation,
  createJobRequisitionValidation,
  validateResult,
  async (req, res) => {
    try {
      const jobData = { ...req.body };
      jobData.createdBy = req.user.id;

      // Handle file attachments
      if (req.files && req.files.length > 0) {
        const attachments = req.files.map(file => ({
          id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
          filename: file.originalname,
          path: file.path,
          size: file.size,
          mimetype: file.mimetype,
          uploadedAt: new Date()
        }));
        jobData.attachments = attachments;
      }

      const newJobRequisition = await JobRequisition.create(jobData);

      // Log the creation
      await AuditLog.create({
        action: 'CREATE',
        resource: 'job_requisition',
        resourceId: newJobRequisition.id,
        userId: req.user.id,
        details: JSON.stringify({
          jobTitle: newJobRequisition.jobTitle,
          department: newJobRequisition.department,
          status: newJobRequisition.requisitionStatus
        }),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(201).json({
        success: true,
        message: 'Job requisition created successfully',
        data: newJobRequisition
      });
    } catch (error) {
      console.error('Error creating job requisition:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @swagger
 * /api/v1/job-requisitions/{id}:
 *   put:
 *     summary: Update a job requisition
 *     tags: [Job Requisitions]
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
 *         description: Job requisition updated successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Not authorized to edit
 *       404:
 *         description: Job requisition not found
 *       500:
 *         description: Server error
 */
router.put('/:id',
  auth,
  upload.array('attachments', 10),
  fileValidation,
  updateJobRequisitionValidation,
  validateResult,
  async (req, res) => {
    try {
      const { id } = req.params;
      const updates = { ...req.body };

      // Check if user can edit this requisition
      const canEdit = await JobRequisition.canEdit(id, req.user.id);
      if (!canEdit) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to edit this job requisition'
        });
      }

      const existingRequisition = await JobRequisition.findById(id);
      if (!existingRequisition) {
        return res.status(404).json({
          success: false,
          message: 'Job requisition not found'
        });
      }

      // Handle file attachments
      if (req.files && req.files.length > 0) {
        let existingAttachments = [];
        if (existingRequisition.attachments) {
          existingAttachments = typeof existingRequisition.attachments === 'string'
            ? JSON.parse(existingRequisition.attachments)
            : existingRequisition.attachments;
        }

        const newAttachments = req.files.map(file => ({
          id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
          filename: file.originalname,
          path: file.path,
          size: file.size,
          mimetype: file.mimetype,
          uploadedAt: new Date()
        }));

        updates.attachments = [...existingAttachments, ...newAttachments];
      }

      const updatedJobRequisition = await JobRequisition.update(id, updates);

      // Log the update
      await AuditLog.create({
        action: 'UPDATE',
        resource: 'job_requisition',
        resourceId: id,
        userId: req.user.id,
        details: JSON.stringify({
          changes: updates,
          oldStatus: existingRequisition.requisitionStatus,
          newStatus: updates.requisitionStatus || existingRequisition.requisitionStatus
        }),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.json({
        success: true,
        message: 'Job requisition updated successfully',
        data: updatedJobRequisition
      });
    } catch (error) {
      console.error('Error updating job requisition:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @swagger
 * /api/v1/job-requisitions/{id}/status:
 *   patch:
 *     summary: Update job requisition status (for approval workflow)
 *     tags: [Job Requisitions]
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
 *             type: object
 *             required:
 *               - requisitionStatus
 *             properties:
 *               requisitionStatus:
 *                 type: string
 *                 enum: [Draft, Pending Approval, Approved, Rejected, On Hold, Cancelled]
 *               comments:
 *                 type: string
 *     responses:
 *       200:
 *         description: Status updated successfully
 *       400:
 *         description: Invalid status transition
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Job requisition not found
 *       500:
 *         description: Server error
 */
router.patch('/:id/status',
  auth,
  authorize(['admin', 'hr_manager']),
  statusUpdateValidation,
  validateResult,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { requisitionStatus, comments } = req.body;

      const existingRequisition = await JobRequisition.findById(id);
      if (!existingRequisition) {
        return res.status(404).json({
          success: false,
          message: 'Job requisition not found'
        });
      }

      // Validate status transition
      const isValidTransition = await JobRequisition.validateStatusTransition(
        existingRequisition.requisitionStatus,
        requisitionStatus
      );

      if (!isValidTransition) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from ${existingRequisition.requisitionStatus} to ${requisitionStatus}`
        });
      }

      const updatedRequisition = await JobRequisition.updateStatus(id, requisitionStatus, req.user.id);

      // Log the status change
      await AuditLog.create({
        action: 'STATUS_CHANGE',
        resource: 'job_requisition',
        resourceId: id,
        userId: req.user.id,
        details: JSON.stringify({
          oldStatus: existingRequisition.requisitionStatus,
          newStatus: requisitionStatus,
          comments: comments || null
        }),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.json({
        success: true,
        message: 'Job requisition status updated successfully',
        data: updatedRequisition
      });
    } catch (error) {
      console.error('Error updating job requisition status:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
);

/**
 * @swagger
 * /api/v1/job-requisitions/{id}:
 *   delete:
 *     summary: Delete a job requisition
 *     tags: [Job Requisitions]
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
 *         description: Job requisition deleted successfully
 *       400:
 *         description: Cannot delete - candidates mapped
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Job requisition not found
 *       500:
 *         description: Server error
 */
router.delete('/:id',
  auth,
  authorize(['admin', 'hr_manager']),
  async (req, res) => {
    try {
      const { id } = req.params;

      const jobRequisition = await JobRequisition.findById(id);
      if (!jobRequisition) {
        return res.status(404).json({
          success: false,
          message: 'Job requisition not found'
        });
      }

      // Check if candidates are mapped
      const canDelete = await JobRequisition.canDelete(id);
      if (!canDelete) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete job requisition with mapped candidates'
        });
      }

      // Delete associated files
      if (jobRequisition.attachments) {
        const attachments = typeof jobRequisition.attachments === 'string'
          ? JSON.parse(jobRequisition.attachments)
          : jobRequisition.attachments;

        for (const attachment of attachments) {
          if (fs.existsSync(attachment.path)) {
            fs.unlinkSync(attachment.path);
          }
        }
      }

      await JobRequisition.delete(id);

      // Log the deletion
      await AuditLog.create({
        action: 'DELETE',
        resource: 'job_requisition',
        resourceId: id,
        userId: req.user.id,
        details: JSON.stringify({
          jobTitle: jobRequisition.jobTitle,
          department: jobRequisition.department
        }),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.json({
        success: true,
        message: 'Job requisition deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting job requisition:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @swagger
 * /api/v1/job-requisitions/{id}/attachments/{attachmentId}:
 *   delete:
 *     summary: Remove an attachment from job requisition
 *     tags: [Job Requisitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: attachmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Attachment removed successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Job requisition or attachment not found
 *       500:
 *         description: Server error
 */
router.delete('/:id/attachments/:attachmentId',
  auth,
  async (req, res) => {
    try {
      const { id, attachmentId } = req.params;

      const canEdit = await JobRequisition.canEdit(id, req.user.id);
      if (!canEdit) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to modify this job requisition'
        });
      }

      const jobRequisition = await JobRequisition.findById(id);
      if (!jobRequisition) {
        return res.status(404).json({
          success: false,
          message: 'Job requisition not found'
        });
      }

      let attachments = [];
      if (jobRequisition.attachments) {
        attachments = typeof jobRequisition.attachments === 'string'
          ? JSON.parse(jobRequisition.attachments)
          : jobRequisition.attachments;
      }

      const attachmentToRemove = attachments.find(att => att.id === attachmentId);
      if (!attachmentToRemove) {
        return res.status(404).json({
          success: false,
          message: 'Attachment not found'
        });
      }

      // Remove file from filesystem
      if (fs.existsSync(attachmentToRemove.path)) {
        fs.unlinkSync(attachmentToRemove.path);
      }

      await JobRequisition.removeAttachment(id, attachmentId);

      res.json({
        success: true,
        message: 'Attachment removed successfully'
      });
    } catch (error) {
      console.error('Error removing attachment:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

module.exports = router;