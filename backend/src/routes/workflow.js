const express = require('express');
const WorkflowOrchestrator = require('../models/WorkflowOrchestrator');
const { auth, authorize, checkPermission } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /workflow/initiate:
 *   post:
 *     summary: Initiate a new application workflow
 *     tags: [Workflow]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - candidateId
 *               - jobRequisitionId
 *             properties:
 *               candidateId:
 *                 type: string
 *               jobRequisitionId:
 *                 type: string
 *               source:
 *                 type: string
 *     responses:
 *       200:
 *         description: Workflow initiated successfully
 */
router.post('/initiate', auth, checkPermission('applications', 'create'), async (req, res) => {
  try {
    const { candidateId, jobRequisitionId, source } = req.body;

    if (!candidateId || !jobRequisitionId) {
      return res.status(400).json({
        success: false,
        message: 'candidateId and jobRequisitionId are required'
      });
    }

    const result = await WorkflowOrchestrator.initiateWorkflow(
      candidateId,
      jobRequisitionId,
      req.user.id,
      {
        source,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    );

    res.json({
      success: true,
      message: 'Workflow initiated successfully',
      data: result
    });
  } catch (error) {
    console.error('Initiate workflow error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /workflow/{applicationId}/transition:
 *   post:
 *     summary: Transition workflow to next stage
 *     tags: [Workflow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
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
 *               - newStage
 *             properties:
 *               newStage:
 *                 type: string
 *                 enum: [New, Screening, Interview, Offer, Pre-Onboarding, Joined, Rejected, Withdrawn]
 *     responses:
 *       200:
 *         description: Workflow transitioned successfully
 */
router.post('/:applicationId/transition', auth, checkPermission('applications', 'update'), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { newStage } = req.body;

    if (!newStage) {
      return res.status(400).json({
        success: false,
        message: 'newStage is required'
      });
    }

    const result = await WorkflowOrchestrator.transitionToStage(
      applicationId,
      newStage,
      req.user.id,
      {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    );

    res.json({
      success: true,
      message: 'Workflow transitioned successfully',
      data: result
    });
  } catch (error) {
    console.error('Transition workflow error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /workflow/{applicationId}/screening:
 *   post:
 *     summary: Complete screening stage
 *     tags: [Workflow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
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
 *               - decision
 *             properties:
 *               decision:
 *                 type: string
 *                 enum: [shortlist, reject, hold]
 *               feedback:
 *                 type: string
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Screening completed successfully
 */
router.post('/:applicationId/screening', auth, checkPermission('applications', 'update'), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { decision, feedback, reason } = req.body;

    if (!decision) {
      return res.status(400).json({
        success: false,
        message: 'decision is required (shortlist, reject, or hold)'
      });
    }

    const result = await WorkflowOrchestrator.completeScreening(
      applicationId,
      decision,
      req.user.id,
      {
        feedback,
        reason,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    );

    res.json({
      success: true,
      message: 'Screening completed successfully',
      data: result
    });
  } catch (error) {
    console.error('Complete screening error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /workflow/interview/{interviewId}/complete:
 *   post:
 *     summary: Complete interview stage
 *     tags: [Workflow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: interviewId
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
 *               - recommendation
 *             properties:
 *               recommendation:
 *                 type: string
 *                 enum: [select, proceed, reject, hold]
 *               feedback:
 *                 type: string
 *               rating:
 *                 type: number
 *               finalRound:
 *                 type: boolean
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Interview completed successfully
 */
router.post('/interview/:interviewId/complete', auth, checkPermission('interviews', 'update'), async (req, res) => {
  try {
    const { interviewId } = req.params;
    const { recommendation, feedback, rating, finalRound, reason } = req.body;

    if (!recommendation) {
      return res.status(400).json({
        success: false,
        message: 'recommendation is required (select, proceed, reject, or hold)'
      });
    }

    const result = await WorkflowOrchestrator.completeInterview(
      interviewId,
      recommendation,
      req.user.id,
      {
        feedback,
        rating,
        finalRound,
        reason,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    );

    res.json({
      success: true,
      message: 'Interview completed successfully',
      data: result
    });
  } catch (error) {
    console.error('Complete interview error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /workflow/{applicationId}/offer/accept:
 *   post:
 *     summary: Accept offer
 *     tags: [Workflow]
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
 *         description: Offer accepted successfully
 */
router.post('/:applicationId/offer/accept', auth, checkPermission('applications', 'update'), async (req, res) => {
  try {
    const { applicationId } = req.params;

    const result = await WorkflowOrchestrator.acceptOffer(
      applicationId,
      req.user.id,
      {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    );

    res.json({
      success: true,
      message: 'Offer accepted successfully',
      data: result
    });
  } catch (error) {
    console.error('Accept offer error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /workflow/{applicationId}/joining:
 *   post:
 *     summary: Complete joining process
 *     tags: [Workflow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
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
 *               - actualJoiningDate
 *             properties:
 *               actualJoiningDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Joining completed successfully
 */
router.post('/:applicationId/joining', auth, checkPermission('applications', 'update'), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { actualJoiningDate } = req.body;

    if (!actualJoiningDate) {
      return res.status(400).json({
        success: false,
        message: 'actualJoiningDate is required'
      });
    }

    const result = await WorkflowOrchestrator.completeJoining(
      applicationId,
      req.user.id,
      actualJoiningDate,
      {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    );

    res.json({
      success: true,
      message: 'Joining completed successfully',
      data: result
    });
  } catch (error) {
    console.error('Complete joining error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /workflow/{applicationId}/reject:
 *   post:
 *     summary: Reject application
 *     tags: [Workflow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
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
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Application rejected successfully
 */
router.post('/:applicationId/reject', auth, checkPermission('applications', 'update'), async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'reason is required'
      });
    }

    const result = await WorkflowOrchestrator.rejectApplication(
      applicationId,
      req.user.id,
      reason,
      {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    );

    res.json({
      success: true,
      message: 'Application rejected successfully',
      data: result
    });
  } catch (error) {
    console.error('Reject application error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /workflow/{applicationId}/withdraw:
 *   post:
 *     summary: Withdraw application (by candidate)
 *     tags: [Workflow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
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
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Application withdrawn successfully
 */
router.post('/:applicationId/withdraw', auth, async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'reason is required'
      });
    }

    const result = await WorkflowOrchestrator.withdrawApplication(
      applicationId,
      reason,
      {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    );

    res.json({
      success: true,
      message: 'Application withdrawn successfully',
      data: result
    });
  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /workflow/{applicationId}/status:
 *   get:
 *     summary: Get workflow status
 *     tags: [Workflow]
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
 *         description: Workflow status retrieved successfully
 */
router.get('/:applicationId/status', auth, checkPermission('applications', 'read'), async (req, res) => {
  try {
    const { applicationId } = req.params;

    const status = await WorkflowOrchestrator.getWorkflowStatus(applicationId);

    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Get workflow status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /workflow/{applicationId}/timeline:
 *   get:
 *     summary: Get workflow timeline (audit trail)
 *     tags: [Workflow]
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
 *         description: Workflow timeline retrieved successfully
 */
router.get('/:applicationId/timeline', auth, checkPermission('applications', 'read'), async (req, res) => {
  try {
    const { applicationId } = req.params;

    const timeline = await WorkflowOrchestrator.getWorkflowTimeline(applicationId);

    res.json({
      success: true,
      data: timeline
    });
  } catch (error) {
    console.error('Get workflow timeline error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
});

module.exports = router;
