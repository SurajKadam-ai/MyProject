const express = require('express');
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const AuditLog = require('../models/AuditLog');
const { auth, checkPermission } = require('../middleware/auth');
const { interviewValidation, idValidation } = require('../middleware/validation');

const router = express.Router();

/**
 * @swagger
 * /interviews:
 *   get:
 *     summary: Get all interviews
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', auth, checkPermission('interviews', 'read'), async (req, res) => {
  try {
    const { status, interviewerId, startDate, endDate } = req.query;
    let interviews;

    if (startDate && endDate) {
      interviews = await Interview.findByDateRange(startDate, endDate);
    } else if (status) {
      interviews = await Interview.findByStatus(status);
    } else if (interviewerId) {
      interviews = await Interview.findByInterviewer(interviewerId);
    } else {
      interviews = await Interview.findAll();
    }

    if (req.user.role === 'interviewer') {
      interviews = interviews.filter(interview => 
        interview.interviewers.includes(req.user.id)
      );
    }

    const interviewsWithDetails = await Interview.getInterviewsWithDetails();
    const filteredInterviews = interviewsWithDetails.filter(interview => 
      interviews.some(i => i.id === interview.id)
    );

    res.json({
      success: true,
      data: filteredInterviews
    });
  } catch (error) {
    console.error('Get interviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /interviews/{id}:
 *   get:
 *     summary: Get interview by ID
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', auth, checkPermission('interviews', 'read'), idValidation, async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found'
      });
    }

    if (req.user.role === 'interviewer' && !interview.interviewers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const interviewsWithDetails = await Interview.getInterviewsWithDetails({ id: req.params.id });
    const interviewDetails = interviewsWithDetails[0];

    res.json({
      success: true,
      data: interviewDetails
    });
  } catch (error) {
    console.error('Get interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /interviews:
 *   post:
 *     summary: Create new interview
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', auth, checkPermission('interviews', 'create'), interviewValidation.create, async (req, res) => {
  try {
    const application = await Application.findById(req.body.applicationId);
    if (!application) {
      return res.status(400).json({
        success: false,
        message: 'Application not found'
      });
    }

    const interview = await Interview.create(req.body);

    if (!interview) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create interview'
      });
    }

    await AuditLog.logUserAction(
      req.user.id,
      'create',
      'interview',
      interview.id,
      req.body,
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.status(201).json({
      success: true,
      message: 'Interview created successfully',
      data: interview
    });
  } catch (error) {
    console.error('Create interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /interviews/{id}/feedback:
 *   post:
 *     summary: Add interview feedback
 *     tags: [Interviews]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:id/feedback', auth, checkPermission('interviews', 'update'), idValidation, interviewValidation.feedback, async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found'
      });
    }

    if (!interview.interviewers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Only assigned interviewers can provide feedback'
      });
    }

    const feedback = {
      ...req.body,
      interviewerId: req.user.id
    };

    const updatedInterview = await Interview.addFeedback(req.params.id, feedback);

    await AuditLog.logUserAction(
      req.user.id,
      'update',
      'interview',
      req.params.id,
      { action: 'add_feedback', feedback },
      { ipAddress: req.ip, userAgent: req.get('User-Agent') }
    );

    res.json({
      success: true,
      message: 'Feedback added successfully',
      data: updatedInterview
    });
  } catch (error) {
    console.error('Add feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;