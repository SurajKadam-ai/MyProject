const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Candidate = require('../models/Candidate');
const Application = require('../models/Application');
const AuditLog = require('../models/AuditLog');
const { auth, authorize, checkPermission } = require('../middleware/auth');
const { idValidation, paginationValidation } = require('../middleware/validation');
const {
  createCandidateValidation,
  updateCandidateValidation,
  fileValidation,
  validateResult
} = require('../middleware/candidateValidation');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/candidates');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const originalName = file.originalname.replace(/\s+/g, '_');
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(originalName));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
    files: 10 // Max 10 files total
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed.'), false);
    }
  }
});

/**
 * @swagger
 * /candidates:
 *   get:
 *     summary: Get all candidates
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: skills
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, blacklisted]
 *       - in: query
 *         name: source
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
 *         description: Candidates retrieved successfully
 */
router.get('/', auth, checkPermission('candidates', 'read'), paginationValidation, async (req, res) => {
  try {
    const {
      search,
      skills,
      status,
      source,
      email,
      location,
      minExperience,
      maxExperience,
      page = 1,
      limit = 10
    } = req.query;

    let candidates;

    // Start with all candidates
    candidates = await Candidate.findAll();

    // Apply filters progressively
    if (search && search.trim()) {
      const searchResults = await Candidate.search(search);
      const searchIds = searchResults.map(c => c.id);
      candidates = candidates.filter(c => searchIds.includes(c.id));
    }

    if (skills && skills.trim()) {
      const skillsArray = skills.split(',').map(s => s.trim()).filter(Boolean);
      if (skillsArray.length > 0) {
        const skillResults = await Candidate.findBySkills(skillsArray);
        const skillIds = skillResults.map(c => c.id);
        candidates = candidates.filter(c => skillIds.includes(c.id));
      }
    }

    if (status && status.trim()) {
      candidates = candidates.filter(c => c.status === status);
    }

    if (source && source.trim()) {
      candidates = candidates.filter(c => c.source === source);
    }

    if (email && email.trim()) {
      const emailTerm = email.toLowerCase();
      candidates = candidates.filter(c =>
        (c.email && c.email.toLowerCase().includes(emailTerm)) ||
        (c.phone && c.phone.includes(email))
      );
    }

    if (location && location.trim()) {
      const locationTerm = location.toLowerCase();
      candidates = candidates.filter(c =>
        (c.currentLocation && c.currentLocation.toLowerCase().includes(locationTerm)) ||
        (c.preferredLocation && c.preferredLocation.toLowerCase().includes(locationTerm))
      );
    }

    if (minExperience && !isNaN(parseInt(minExperience))) {
      const minExp = parseInt(minExperience);
      candidates = candidates.filter(c =>
        c.totalExperience !== undefined && c.totalExperience >= minExp
      );
    }

    if (maxExperience && !isNaN(parseInt(maxExperience))) {
      const maxExp = parseInt(maxExperience);
      candidates = candidates.filter(c =>
        c.totalExperience !== undefined && c.totalExperience <= maxExp
      );
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedCandidates = candidates.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        candidates: paginatedCandidates,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: candidates.length,
          pages: Math.ceil(candidates.length / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /candidates/{id}:
 *   get:
 *     summary: Get candidate by ID
 *     tags: [Candidates]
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
 *         description: Candidate retrieved successfully
 *       404:
 *         description: Candidate not found
 */
router.get('/:id', auth, checkPermission('candidates', 'read'), idValidation, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    const applications = await Application.findByCandidate(req.params.id);

    res.json({
      success: true,
      data: {
        ...candidate,
        applications
      }
    });
  } catch (error) {
    console.error('Get candidate error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /candidates:
 *   post:
 *     summary: Create new candidate
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Candidate'
 *     responses:
 *       201:
 *         description: Candidate created successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email already exists
 */
router.post('/',
  auth,
  checkPermission('candidates', 'create'),
  upload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'documents', maxCount: 5 }
  ]),
  fileValidation,
  createCandidateValidation,
  validateResult,
  async (req, res) => {
  try {
    const candidateData = { ...req.body };

    // Handle file uploads
    if (req.files && req.files.resume && req.files.resume[0]) {
      const resumeFile = req.files.resume[0];
      candidateData.resumeUrl = `/uploads/candidates/${resumeFile.filename}`;
    }

    if (req.files && req.files.documents && req.files.documents.length > 0) {
      const documents = req.files.documents.map(file => ({
        id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        filename: file.originalname,
        path: `/uploads/candidates/${file.filename}`,
        size: file.size,
        mimetype: file.mimetype,
        uploadedAt: new Date()
      }));
      candidateData.documents = documents;
    }

    const candidate = await Candidate.create(candidateData);

    if (!candidate) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create candidate'
      });
    }

    await AuditLog.create({
      action: 'CREATE',
      resource: 'candidate',
      resourceId: candidate.id,
      userId: req.user.id,
      details: JSON.stringify({
        candidateName: `${candidate.firstName} ${candidate.lastName}`,
        email: candidate.email,
        source: candidate.source,
        status: candidate.status
      }),
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.status(201).json({
      success: true,
      message: 'Candidate created successfully',
      data: candidate
    });
  } catch (error) {
    console.error('Create candidate error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /api/v1/candidates/draft:
 *   post:
 *     summary: Save candidate as draft (minimal validation)
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       201:
 *         description: Draft saved successfully
 *       400:
 *         description: Validation error
 */
router.post('/draft',
  auth,
  checkPermission('candidates', 'create'),
  upload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'documents', maxCount: 5 }
  ]),
  async (req, res) => {
    try {
      const candidateData = {
        ...req.body,
        status: 'New' // Use valid enum value for draft
      };

      // Handle file uploads for draft
      if (req.files && req.files.resume && req.files.resume[0]) {
        const resumeFile = req.files.resume[0];
        candidateData.resumeUrl = `/uploads/candidates/${resumeFile.filename}`;
      }

      if (req.files && req.files.documents && req.files.documents.length > 0) {
        const documents = req.files.documents.map(file => ({
          id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
          filename: file.originalname,
          path: `/uploads/candidates/${file.filename}`,
          size: file.size,
          mimetype: file.mimetype,
          uploadedAt: new Date()
        }));
        candidateData.documents = documents;
      }

      const candidate = await Candidate.create(candidateData);

      if (!candidate) {
        return res.status(500).json({
          success: false,
          message: 'Failed to save draft'
        });
      }

      await AuditLog.create({
        action: 'DRAFT_SAVE',
        resource: 'candidate',
        resourceId: candidate.id,
        userId: req.user.id,
        details: JSON.stringify({
          candidateName: `${candidate.firstName || ''} ${candidate.lastName || ''}`.trim(),
          email: candidate.email || 'No email provided',
          status: 'Draft'
        }),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(201).json({
        success: true,
        message: 'Draft saved successfully',
        data: candidate
      });
    } catch (error) {
      console.error('Save draft error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

/**
 * @swagger
 * /candidates/{id}:
 *   put:
 *     summary: Update candidate
 *     tags: [Candidates]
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
 *             $ref: '#/components/schemas/Candidate'
 *     responses:
 *       200:
 *         description: Candidate updated successfully
 *       404:
 *         description: Candidate not found
 */
router.put('/:id',
  auth,
  checkPermission('candidates', 'update'),
  idValidation,
  upload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'documents', maxCount: 5 }
  ]),
  updateCandidateValidation,
  validateResult,
  async (req, res) => {
  try {
    const existingCandidate = await Candidate.findById(req.params.id);

    if (!existingCandidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    const updateData = { ...req.body };

    // Handle new file uploads for updates
    if (req.files && req.files.resume && req.files.resume[0]) {
      const resumeFile = req.files.resume[0];
      updateData.resumeUrl = `/uploads/candidates/${resumeFile.filename}`;

      // Delete old resume file if it exists
      if (existingCandidate.resumeUrl) {
        const oldFilePath = path.join(__dirname, '../../uploads/candidates',
          path.basename(existingCandidate.resumeUrl));
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
    }

    if (req.files && req.files.documents && req.files.documents.length > 0) {
      let existingDocuments = [];
      if (existingCandidate.documents) {
        existingDocuments = typeof existingCandidate.documents === 'string'
          ? JSON.parse(existingCandidate.documents)
          : existingCandidate.documents;
      }

      const newDocuments = req.files.documents.map(file => ({
        id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        filename: file.originalname,
        path: `/uploads/candidates/${file.filename}`,
        size: file.size,
        mimetype: file.mimetype,
        uploadedAt: new Date()
      }));

      updateData.documents = [...existingDocuments, ...newDocuments];
    }

    const updatedCandidate = await Candidate.update(req.params.id, updateData);

    await AuditLog.create({
      action: 'UPDATE',
      resource: 'candidate',
      resourceId: req.params.id,
      userId: req.user.id,
      details: JSON.stringify({
        candidateName: `${existingCandidate.firstName} ${existingCandidate.lastName}`,
        changes: updateData,
        oldStatus: existingCandidate.status,
        newStatus: updateData.status || existingCandidate.status
      }),
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Candidate updated successfully',
      data: updatedCandidate
    });
  } catch (error) {
    console.error('Update candidate error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /candidates/{id}:
 *   delete:
 *     summary: Delete candidate
 *     tags: [Candidates]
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
 *         description: Candidate deleted successfully
 *       404:
 *         description: Candidate not found
 */
router.delete('/:id', auth, authorize('admin', 'hr_manager'), idValidation, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    const applications = await Application.findByCandidate(req.params.id);
    const cascadeDelete = req.query.cascade === 'true';

    if (applications.length > 0 && !cascadeDelete) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete candidate with existing applications',
        data: {
          applicationCount: applications.length,
          requiresCascade: true,
          applications: applications.map(app => ({
            id: app.id,
            jobTitle: app.job?.jobTitle || 'Unknown',
            status: app.status
          }))
        }
      });
    }

    // If cascade delete is requested, delete all applications first
    if (cascadeDelete && applications.length > 0) {
      for (const application of applications) {
        await Application.delete(application.id);
        await AuditLog.logUserAction(
          req.user.id,
          'delete',
          'application',
          application.id,
          { reason: 'Cascade delete from candidate deletion', candidateId: req.params.id },
          { ipAddress: req.ip, userAgent: req.get('User-Agent') }
        );
      }
    }

    const deleted = await Candidate.delete(req.params.id);

    if (!deleted) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete candidate'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'delete',
      'candidate',
      req.params.id,
      candidate,
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: cascadeDelete && applications.length > 0
        ? `Candidate deleted successfully along with ${applications.length} application(s)`
        : 'Candidate deleted successfully',
      data: {
        deletedApplications: cascadeDelete ? applications.length : 0
      }
    });
  } catch (error) {
    console.error('Delete candidate error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /candidates/{id}/tags:
 *   post:
 *     summary: Add tag to candidate
 *     tags: [Candidates]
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
 *               - tag
 *             properties:
 *               tag:
 *                 type: string
 *     responses:
 *       200:
 *         description: Tag added successfully
 *       404:
 *         description: Candidate not found
 */
router.post('/:id/tags', auth, checkPermission('candidates', 'update'), idValidation, async (req, res) => {
  try {
    const { tag } = req.body;

    if (!tag || tag.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tag is required'
      });
    }

    const updatedCandidate = await Candidate.addTag(req.params.id, tag.trim());

    if (!updatedCandidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'update',
      'candidate',
      req.params.id,
      { action: 'add_tag', tag },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: 'Tag added successfully',
      data: updatedCandidate
    });
  } catch (error) {
    console.error('Add tag error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /candidates/{id}/tags/{tag}:
 *   delete:
 *     summary: Remove tag from candidate
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: tag
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tag removed successfully
 *       404:
 *         description: Candidate not found
 */
router.delete('/:id/tags/:tag', auth, checkPermission('candidates', 'update'), idValidation, async (req, res) => {
  try {
    const updatedCandidate = await Candidate.removeTag(req.params.id, req.params.tag);

    if (!updatedCandidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'update',
      'candidate',
      req.params.id,
      { action: 'remove_tag', tag: req.params.tag },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: 'Tag removed successfully',
      data: updatedCandidate
    });
  } catch (error) {
    console.error('Remove tag error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /candidates/import:
 *   post:
 *     summary: Bulk import candidates
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - candidates
 *             properties:
 *               candidates:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/Candidate'
 *     responses:
 *       200:
 *         description: Candidates imported successfully
 *       400:
 *         description: Validation error
 */
router.post('/import', auth, authorize('admin', 'hr_manager'), async (req, res) => {
  try {
    const { candidates } = req.body;

    if (!candidates || !Array.isArray(candidates)) {
      return res.status(400).json({
        success: false,
        message: 'Candidates array is required'
      });
    }

    const results = {
      created: [],
      skipped: [],
      errors: []
    };

    for (const candidateData of candidates) {
      try {
        const existingCandidate = await Candidate.findByEmail(candidateData.email);
        if (existingCandidate) {
          results.skipped.push({
            email: candidateData.email,
            reason: 'Email already exists'
          });
          continue;
        }

        const candidate = await Candidate.create(candidateData);
        if (candidate) {
          results.created.push(candidate);
        }
      } catch (error) {
        results.errors.push({
          candidateData,
          error: error.message
        });
      }
    }

    await AuditLog.logUserAction(
      req.user.id,
      'import',
      'candidate',
      'bulk',
      {
        totalProcessed: candidates.length,
        created: results.created.length,
        skipped: results.skipped.length,
        errors: results.errors.length
      },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: `Import completed. Created: ${results.created.length}, Skipped: ${results.skipped.length}, Errors: ${results.errors.length}`,
      data: results
    });
  } catch (error) {
    console.error('Import candidates error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;