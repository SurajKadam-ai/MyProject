const express = require('express');
const JobRequisition = require('../models/JobRequisition');
const Candidate = require('../models/Candidate');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /reports/dashboard:
 *   get:
 *     summary: Get dashboard statistics
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 */
router.get('/dashboard', auth, async (req, res) => {
  try {
    const jobs = await JobRequisition.findAll();
    const candidates = await Candidate.findAll();
    const applications = await Application.findAll();
    const interviews = await Interview.findAll();

    const stats = {
      jobs: {
        total: jobs.length,
        open: jobs.filter(j => j.status === 'open').length,
        draft: jobs.filter(j => j.status === 'draft').length,
        closed: jobs.filter(j => j.status === 'closed').length
      },
      candidates: {
        total: candidates.length,
        active: candidates.filter(c => c.status === 'active').length,
        inactive: candidates.filter(c => c.status === 'inactive').length
      },
      applications: {
        total: applications.length,
        applied: applications.filter(a => a.status === 'applied').length,
        screening: applications.filter(a => a.status === 'screening').length,
        interviewed: applications.filter(a => a.status === 'interviewed').length,
        hired: applications.filter(a => a.status === 'hired').length,
        rejected: applications.filter(a => a.status === 'rejected').length
      },
      interviews: {
        total: interviews.length,
        scheduled: interviews.filter(i => i.status === 'scheduled').length,
        completed: interviews.filter(i => i.status === 'completed').length,
        cancelled: interviews.filter(i => i.status === 'cancelled').length
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /reports/hiring-funnel:
 *   get:
 *     summary: Get hiring funnel metrics
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 */
router.get('/hiring-funnel', auth, async (req, res) => {
  try {
    const { jobId, startDate, endDate } = req.query;
    const filters = {};

    if (jobId) filters.jobId = jobId;

    let applications = await Application.findAll(filters);

    if (startDate && endDate) {
      applications = applications.filter(app => {
        const appDate = new Date(app.appliedDate);
        return appDate >= new Date(startDate) && appDate <= new Date(endDate);
      });
    }

    const funnel = {
      applied: applications.length,
      screening: applications.filter(a => ['screening', 'interviewed', 'assessment', 'offer', 'hired'].includes(a.status)).length,
      interviewed: applications.filter(a => ['interviewed', 'assessment', 'offer', 'hired'].includes(a.status)).length,
      offer: applications.filter(a => ['offer', 'hired'].includes(a.status)).length,
      hired: applications.filter(a => a.status === 'hired').length,
      rejected: applications.filter(a => a.status === 'rejected').length
    };

    const conversionRates = {
      screeningRate: funnel.applied > 0 ? (funnel.screening / funnel.applied * 100).toFixed(2) : 0,
      interviewRate: funnel.screening > 0 ? (funnel.interviewed / funnel.screening * 100).toFixed(2) : 0,
      offerRate: funnel.interviewed > 0 ? (funnel.offer / funnel.interviewed * 100).toFixed(2) : 0,
      hireRate: funnel.offer > 0 ? (funnel.hired / funnel.offer * 100).toFixed(2) : 0
    };

    res.json({
      success: true,
      data: {
        funnel,
        conversionRates
      }
    });
  } catch (error) {
    console.error('Hiring funnel error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /reports/recruitment-funnel:
 *   get:
 *     summary: Get recruitment funnel metrics with detailed stage breakdown
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *         description: Time range filter (last7days, last30days, last90days, etc.)
 */
router.get('/recruitment-funnel', auth, async (req, res) => {
  try {
    const { timeRange, department, jobType } = req.query;
    let applications = await Application.findAll();

    // Apply time range filter
    if (timeRange) {
      const now = new Date();
      let startDate;

      switch (timeRange) {
        case 'last7days':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'last30days':
          startDate = new Date(now.setDate(now.getDate() - 30));
          break;
        case 'last90days':
          startDate = new Date(now.setDate(now.getDate() - 90));
          break;
        case 'last6months':
          startDate = new Date(now.setMonth(now.getMonth() - 6));
          break;
        case 'lastyear':
          startDate = new Date(now.setFullYear(now.getFullYear() - 1));
          break;
        default:
          startDate = new Date(now.setDate(now.getDate() - 30));
      }

      applications = applications.filter(app => new Date(app.appliedDate) >= startDate);
    }

    // Apply additional filters
    if (department || jobType) {
      const jobs = await JobRequisition.findAll();
      const filteredJobIds = jobs
        .filter(job => {
          if (department && job.department !== department) return false;
          if (jobType && job.jobType !== jobType) return false;
          return true;
        })
        .map(job => job.id);

      applications = applications.filter(app => filteredJobIds.includes(app.jobRequisitionId));
    }

    const funnel = {
      applied: applications.length,
      screening: applications.filter(a => ['screening', 'interviewing', 'offer', 'hired'].includes(a.status)).length,
      interviewing: applications.filter(a => ['interviewing', 'offer', 'hired'].includes(a.status)).length,
      offer: applications.filter(a => ['offer', 'hired'].includes(a.status)).length,
      hired: applications.filter(a => a.status === 'hired').length,
      rejected: applications.filter(a => a.status === 'rejected').length,
      withdrawn: applications.filter(a => a.status === 'withdrawn').length
    };

    const conversionRates = {
      screeningRate: funnel.applied > 0 ? ((funnel.screening / funnel.applied) * 100).toFixed(1) : 0,
      interviewRate: funnel.screening > 0 ? ((funnel.interviewing / funnel.screening) * 100).toFixed(1) : 0,
      offerRate: funnel.interviewing > 0 ? ((funnel.offer / funnel.interviewing) * 100).toFixed(1) : 0,
      hireRate: funnel.offer > 0 ? ((funnel.hired / funnel.offer) * 100).toFixed(1) : 0
    };

    res.json({
      success: true,
      data: {
        funnel,
        conversionRates,
        total: applications.length
      }
    });
  } catch (error) {
    console.error('Recruitment funnel error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /reports/time-to-hire:
 *   get:
 *     summary: Get time to hire metrics
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 */
router.get('/time-to-hire', auth, async (req, res) => {
  try {
    const { timeRange, department } = req.query;
    let applications = await Application.findAll();

    // Filter hired applications only
    applications = applications.filter(app => app.status === 'hired');

    // Apply time range filter
    if (timeRange) {
      const now = new Date();
      let startDate;

      switch (timeRange) {
        case 'last7days':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'last30days':
          startDate = new Date(now.setDate(now.getDate() - 30));
          break;
        case 'last90days':
          startDate = new Date(now.setDate(now.getDate() - 90));
          break;
        default:
          startDate = new Date(now.setDate(now.getDate() - 30));
      }

      applications = applications.filter(app => new Date(app.appliedDate) >= startDate);
    }

    // Apply department filter
    if (department) {
      const jobs = await JobRequisition.findAll();
      const filteredJobIds = jobs
        .filter(job => job.department === department)
        .map(job => job.id);

      applications = applications.filter(app => filteredJobIds.includes(app.jobRequisitionId));
    }

    // Calculate time to hire for each application
    const timeToHireData = applications.map(app => {
      const applied = new Date(app.appliedDate);
      const hired = new Date(app.updatedAt || app.appliedDate); // Use updatedAt as hire date approximation
      const days = Math.ceil((hired - applied) / (1000 * 60 * 60 * 24));
      return { days, applicationId: app.id };
    });

    const averageTimeToHire = timeToHireData.length > 0
      ? (timeToHireData.reduce((sum, item) => sum + item.days, 0) / timeToHireData.length).toFixed(1)
      : 0;

    const medianTimeToHire = timeToHireData.length > 0
      ? timeToHireData.sort((a, b) => a.days - b.days)[Math.floor(timeToHireData.length / 2)]?.days || 0
      : 0;

    res.json({
      success: true,
      data: {
        averageTimeToHire: parseFloat(averageTimeToHire),
        medianTimeToHire,
        totalHires: applications.length,
        breakdown: timeToHireData.slice(0, 10) // Return first 10 for chart
      }
    });
  } catch (error) {
    console.error('Time to hire error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /reports/source-effectiveness:
 *   get:
 *     summary: Get source effectiveness metrics
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 */
router.get('/source-effectiveness', auth, async (req, res) => {
  try {
    const { timeRange } = req.query;
    let applications = await Application.findAll();

    // Apply time range filter
    if (timeRange) {
      const now = new Date();
      let startDate;

      switch (timeRange) {
        case 'last7days':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'last30days':
          startDate = new Date(now.setDate(now.getDate() - 30));
          break;
        case 'last90days':
          startDate = new Date(now.setDate(now.getDate() - 90));
          break;
        default:
          startDate = new Date(now.setDate(now.getDate() - 30));
      }

      applications = applications.filter(app => new Date(app.appliedDate) >= startDate);
    }

    // Group by source
    const sourceStats = {};
    applications.forEach(app => {
      const source = app.source || 'Unknown';
      if (!sourceStats[source]) {
        sourceStats[source] = {
          total: 0,
          hired: 0,
          interviewed: 0,
          rejected: 0
        };
      }

      sourceStats[source].total++;
      if (app.status === 'hired') sourceStats[source].hired++;
      if (app.status === 'interviewing') sourceStats[source].interviewed++;
      if (app.status === 'rejected') sourceStats[source].rejected++;
    });

    // Calculate effectiveness metrics
    const effectiveness = Object.entries(sourceStats).map(([source, stats]) => ({
      source,
      total: stats.total,
      hired: stats.hired,
      interviewed: stats.interviewed,
      rejected: stats.rejected,
      hireRate: stats.total > 0 ? ((stats.hired / stats.total) * 100).toFixed(1) : 0,
      interviewRate: stats.total > 0 ? ((stats.interviewed / stats.total) * 100).toFixed(1) : 0
    })).sort((a, b) => b.total - a.total);

    res.json({
      success: true,
      data: {
        sources: effectiveness,
        totalApplications: applications.length
      }
    });
  } catch (error) {
    console.error('Source effectiveness error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /reports/recruiter-performance:
 *   get:
 *     summary: Get recruiter performance metrics
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 */
router.get('/recruiter-performance', auth, async (req, res) => {
  try {
    const { timeRange } = req.query;
    let applications = await Application.findAll();
    const jobs = await JobRequisition.findAll();

    // Apply time range filter
    if (timeRange) {
      const now = new Date();
      let startDate;

      switch (timeRange) {
        case 'last7days':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'last30days':
          startDate = new Date(now.setDate(now.getDate() - 30));
          break;
        case 'last90days':
          startDate = new Date(now.setDate(now.getDate() - 90));
          break;
        default:
          startDate = new Date(now.setDate(now.getDate() - 30));
      }

      applications = applications.filter(app => new Date(app.appliedDate) >= startDate);
    }

    // Group by job requisition owner (recruiter)
    const recruiterStats = {};

    applications.forEach(app => {
      const job = jobs.find(j => j.id === app.jobRequisitionId);
      const recruiter = job?.requisitionOwner || 'Unknown';

      if (!recruiterStats[recruiter]) {
        recruiterStats[recruiter] = {
          applicationsReceived: 0,
          hired: 0,
          interviewed: 0,
          rejected: 0,
          openPositions: 0
        };
      }

      recruiterStats[recruiter].applicationsReceived++;
      if (app.status === 'hired') recruiterStats[recruiter].hired++;
      if (app.status === 'interviewing') recruiterStats[recruiter].interviewed++;
      if (app.status === 'rejected') recruiterStats[recruiter].rejected++;
    });

    // Add open positions count
    jobs.forEach(job => {
      const recruiter = job.requisitionOwner || 'Unknown';
      if (job.requisitionStatus === 'Approved' && recruiterStats[recruiter]) {
        recruiterStats[recruiter].openPositions++;
      }
    });

    // Calculate performance metrics
    const performance = Object.entries(recruiterStats).map(([recruiter, stats]) => ({
      recruiter,
      applicationsReceived: stats.applicationsReceived,
      hired: stats.hired,
      interviewed: stats.interviewed,
      rejected: stats.rejected,
      openPositions: stats.openPositions,
      hireRate: stats.applicationsReceived > 0 ? ((stats.hired / stats.applicationsReceived) * 100).toFixed(1) : 0,
      interviewRate: stats.applicationsReceived > 0 ? ((stats.interviewed / stats.applicationsReceived) * 100).toFixed(1) : 0
    })).sort((a, b) => b.hired - a.hired);

    res.json({
      success: true,
      data: {
        recruiters: performance,
        totalApplications: applications.length
      }
    });
  } catch (error) {
    console.error('Recruiter performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;