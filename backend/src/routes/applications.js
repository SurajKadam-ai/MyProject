const express = require('express');
const Application = require('../models/Application');
const Candidate = require('../models/Candidate');
const JobRequisition = require('../models/JobRequisition');
const AuditLog = require('../models/AuditLog');
const { auth, authorize, checkPermission } = require('../middleware/auth');
const { applicationValidation, idValidation, paginationValidation } = require('../middleware/validation');

const router = express.Router();

/**
 * @swagger
 * /applications:
 *   get:
 *     summary: Get all applications
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: jobId
 *         schema:
 *           type: string
 *       - in: query
 *         name: candidateId
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Applications retrieved successfully
 */
router.get('/', auth, checkPermission('applications', 'read'), paginationValidation, async (req, res) => {
  try {
    const { status, jobId, candidateId, page = 1, limit = 10 } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (jobId) filters.jobId = jobId;
    if (candidateId) filters.candidateId = candidateId;

    const applications = await Application.getApplicationsWithDetails(filters);

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedApplications = applications.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        applications: paginatedApplications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: applications.length,
          pages: Math.ceil(applications.length / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// ===== CANDIDATE MAPPING ROUTES (MUST BE BEFORE /:id ROUTE) =====

/**
 * @swagger
 * /applications/mappings:
 *   get:
 *     summary: Get candidate mappings with filters
 *     tags: [Applications, CandidateMapping]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: jobRequisitionId
 *         schema:
 *           type: string
 *       - in: query
 *         name: candidateId
 *         schema:
 *           type: string
 *       - in: query
 *         name: applicationId
 *         schema:
 *           type: string
 *       - in: query
 *         name: candidateName
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Candidate mappings retrieved successfully
 */
router.get('/mappings', auth, checkPermission('applications', 'read'), async (req, res) => {
  try {
    const { jobRequisitionId, candidateId, applicationId, candidateName, status } = req.query;

    const mappings = await Application.searchMappings({
      jobRequisitionId,
      candidateId,
      applicationId,
      candidateName,
      status
    });

    await AuditLog.create({
      action: 'VIEW',
      resource: 'candidate-mappings',
      resourceId: 'search',
      userId: req.user.id,
      details: JSON.stringify({ filters: req.query }),
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      data: {
        mappings,
        total: mappings.length
      }
    });

  } catch (error) {
    console.error('Get mappings error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /applications/map-candidates:
 *   post:
 *     summary: Map candidates to job requisition
 *     tags: [Applications, CandidateMapping]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               jobRequisitionId:
 *                 type: string
 *               candidateIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Candidates mapped successfully
 */
router.post('/map-candidates', auth, checkPermission('applications', 'create'), async (req, res) => {
  try {
    const { jobRequisitionId, candidateIds } = req.body;

    // Validation
    if (!jobRequisitionId) {
      return res.status(400).json({
        success: false,
        message: 'Please select a job requisition.',
        field: 'jobRequisitionId'
      });
    }

    if (!candidateIds || !Array.isArray(candidateIds) || candidateIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one candidate to map.',
        field: 'candidateIds'
      });
    }

    // Verify job requisition exists
    const jobRequisition = await JobRequisition.findById(jobRequisitionId);
    if (!jobRequisition) {
      return res.status(400).json({
        success: false,
        message: 'Selected requisition does not exist.',
        field: 'jobRequisitionId'
      });
    }

    // Map candidates
    const result = await Application.mapCandidates(
      jobRequisitionId,
      candidateIds,
      req.user.id
    );

    // Log successful mappings
    for (const mapping of result.success) {
      await AuditLog.create({
        action: 'CREATE',
        resource: 'candidate-mapping',
        resourceId: mapping.applicationId,
        userId: req.user.id,
        details: JSON.stringify({
          candidateId: mapping.candidateId,
          jobRequisitionId: mapping.jobRequisitionId,
          candidateName: `${mapping.candidate.firstName} ${mapping.candidate.lastName}`,
          jobTitle: mapping.jobRequisition.jobTitle
        }),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });
    }

    res.status(201).json({
      success: true,
      message: `Successfully mapped ${result.totalMapped} candidate(s). ${result.totalErrors} error(s).`,
      data: result
    });

  } catch (error) {
    console.error('Map candidates error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /applications/job/{jobRequisitionId}/mappings:
 *   get:
 *     summary: Get all candidates mapped to a specific job requisition
 *     tags: [Applications, CandidateMapping]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobRequisitionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Mapped candidates retrieved successfully
 */
router.get('/job/:jobRequisitionId/mappings', auth, checkPermission('applications', 'read'), async (req, res) => {
  try {
    const { jobRequisitionId } = req.params;

    // Verify job requisition exists
    const jobRequisition = await JobRequisition.findById(jobRequisitionId);
    if (!jobRequisition) {
      return res.status(404).json({
        success: false,
        message: 'Job requisition not found'
      });
    }

    const mappings = await Application.getMappingsForJob(jobRequisitionId);

    await AuditLog.create({
      action: 'VIEW',
      resource: 'job-candidate-mappings',
      resourceId: jobRequisitionId,
      userId: req.user.id,
      details: JSON.stringify({
        jobTitle: jobRequisition.jobTitle,
        mappingsCount: mappings.length
      }),
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      data: {
        jobRequisition: {
          id: jobRequisition.id,
          jobTitle: jobRequisition.jobTitle,
          department: jobRequisition.department,
          requisitionStatus: jobRequisition.requisitionStatus
        },
        mappings,
        total: mappings.length
      }
    });

  } catch (error) {
    console.error('Get job mappings error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /applications/{id}:
 *   get:
 *     summary: Get application by ID
 *     tags: [Applications]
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
 *         description: Application retrieved successfully
 *       404:
 *         description: Application not found
 */
router.get('/:id', auth, checkPermission('applications', 'read'), idValidation, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    const candidate = await Candidate.findById(application.candidateId);
    const job = await JobRequisition.findById(application.jobRequisitionId);

    res.json({
      success: true,
      data: {
        ...application,
        candidate,
        job
      }
    });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /applications:
 *   post:
 *     summary: Create new application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Application'
 *     responses:
 *       201:
 *         description: Application created successfully
 *       400:
 *         description: Validation error
 */
router.post('/', auth, checkPermission('applications', 'create'), applicationValidation.create, async (req, res) => {
  try {
    const { candidateId, jobId } = req.body;

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(400).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    const job = await JobRequisition.findById(jobId);
    if (!job) {
      return res.status(400).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Job is not open for applications'
      });
    }

    const existingApplication = await Application.findAll({ candidateId, jobId });
    if (existingApplication.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Candidate has already applied for this job'
      });
    }

    const application = await Application.create(req.body);

    if (!application) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create application'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'create',
      'application',
      application.id,
      req.body,
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      data: application
    });
  } catch (error) {
    console.error('Create application error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /applications/{id}/status:
 *   put:
 *     summary: Update application status
 *     tags: [Applications]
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
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [applied, screening, interviewed, assessment, offer, hired, rejected, withdrawn]
 *               rejectionReason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Status updated successfully
 *       404:
 *         description: Application not found
 */
router.put('/:id/status', auth, checkPermission('applications', 'update'), idValidation, applicationValidation.updateStatus, async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    const existingApplication = await Application.findById(req.params.id);
    if (!existingApplication) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    const updatedApplication = await Application.updateStatus(req.params.id, status, rejectionReason);

    await AuditLog.logUserAction(
      req.user.id,
      'update',
      'application',
      req.params.id,
      {
        action: 'status_change',
        from: existingApplication.status,
        to: status,
        rejectionReason
      },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: updatedApplication
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /applications/{id}/notes:
 *   post:
 *     summary: Add note to application
 *     tags: [Applications]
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
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *               isPrivate:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Note added successfully
 *       404:
 *         description: Application not found
 */
router.post('/:id/notes', auth, checkPermission('applications', 'update'), idValidation, async (req, res) => {
  try {
    const { content, isPrivate = false } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Note content is required'
      });
    }

    const note = {
      authorId: req.user.id,
      content: content.trim(),
      isPrivate
    };

    const updatedApplication = await Application.addNote(req.params.id, note);

    if (!updatedApplication) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'update',
      'application',
      req.params.id,
      { action: 'add_note', isPrivate },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: 'Note added successfully',
      data: updatedApplication
    });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /applications/{id}/rating:
 *   put:
 *     summary: Set application rating
 *     tags: [Applications]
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
 *               - rating
 *             properties:
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *     responses:
 *       200:
 *         description: Rating updated successfully
 *       404:
 *         description: Application not found
 */
router.put('/:id/rating', auth, checkPermission('applications', 'update'), idValidation, async (req, res) => {
  try {
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const updatedApplication = await Application.setRating(req.params.id, rating);

    if (!updatedApplication) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'update',
      'application',
      req.params.id,
      { action: 'set_rating', rating },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: 'Rating updated successfully',
      data: updatedApplication
    });
  } catch (error) {
    console.error('Set rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /applications/jobs/{jobId}/pipeline:
 *   get:
 *     summary: Get application pipeline for a job
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pipeline retrieved successfully
 *       404:
 *         description: Job not found
 */
router.get('/jobs/:jobId/pipeline', auth, checkPermission('applications', 'read'), async (req, res) => {
  try {
    const job = await JobRequisition.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const pipeline = await Application.getApplicationsPipeline(req.params.jobId);

    res.json({
      success: true,
      data: {
        job,
        pipeline
      }
    });
  } catch (error) {
    console.error('Get pipeline error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /applications/mappings/{applicationId}:
 *   delete:
 *     summary: Delete a candidate mapping (only if workflow hasn't started)
 *     tags: [Applications, CandidateMapping]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Mapping deleted successfully
 */
router.delete('/mappings/:applicationId', auth, checkPermission('applications', 'delete'), async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application mapping not found'
      });
    }

    // Check if workflow has started (has interviews or moved beyond 'applied' status)
    if (application.status !== 'applied') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete mapping: workflow has already started for this candidate.'
      });
    }

    // Get candidate and job details for audit log
    const candidate = await Candidate.findById(application.candidateId);
    const jobRequisition = await JobRequisition.findById(application.jobRequisitionId);

    const deleted = await Application.delete(applicationId);

    if (deleted) {
      await AuditLog.create({
        action: 'DELETE',
        resource: 'candidate-mapping',
        resourceId: applicationId,
        userId: req.user.id,
        details: JSON.stringify({
          candidateId: application.candidateId,
          candidateName: candidate ? `${candidate.firstName} ${candidate.lastName}` : 'Unknown',
          jobRequisitionId: application.jobRequisitionId,
          jobTitle: jobRequisition ? jobRequisition.jobTitle : 'Unknown',
          status: application.status
        }),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.json({
        success: true,
        message: 'Candidate mapping deleted successfully'
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Application mapping not found'
      });
    }

  } catch (error) {
    console.error('Delete mapping error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;