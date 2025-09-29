const db = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Interview:
 *       type: object
 *       required:
 *         - applicationId
 *         - type
 *         - scheduledAt
 *         - interviewers
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated unique identifier
 *         applicationId:
 *           type: string
 *           description: ID of the related application
 *         type:
 *           type: string
 *           enum: [phone-screen, video-call, in-person, technical, panel, behavioral]
 *           description: Type of interview
 *         title:
 *           type: string
 *           description: Interview title/name
 *         description:
 *           type: string
 *           description: Interview description
 *         scheduledAt:
 *           type: string
 *           format: date-time
 *           description: Scheduled interview date and time
 *         duration:
 *           type: number
 *           description: Interview duration in minutes
 *         location:
 *           type: string
 *           description: Interview location (room, address, or video link)
 *         interviewers:
 *           type: array
 *           items:
 *             type: string
 *           description: Array of interviewer user IDs
 *         status:
 *           type: string
 *           enum: [scheduled, completed, cancelled, no-show, rescheduled]
 *           default: scheduled
 *           description: Interview status
 *         feedback:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               interviewerId:
 *                 type: string
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *               comments:
 *                 type: string
 *               strengths:
 *                 type: array
 *                 items:
 *                   type: string
 *               weaknesses:
 *                 type: array
 *                 items:
 *                   type: string
 *               recommendation:
 *                 type: string
 *                 enum: [hire, no-hire, maybe, strong-hire]
 *               submittedAt:
 *                 type: string
 *                 format: date-time
 *         notes:
 *           type: string
 *           description: General interview notes
 *         recordingUrl:
 *           type: string
 *           description: URL to interview recording if available
 *         meetingLink:
 *           type: string
 *           description: Video meeting link
 *         reminder:
 *           type: object
 *           properties:
 *             sent:
 *               type: boolean
 *             sentAt:
 *               type: string
 *               format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

class Interview {
  static async create(interviewData) {
    const interview = {
      applicationId: interviewData.applicationId,
      type: interviewData.type,
      title: interviewData.title || `${interviewData.type} Interview`,
      description: interviewData.description || '',
      scheduledAt: interviewData.scheduledAt,
      duration: interviewData.duration || 60,
      location: interviewData.location || '',
      interviewers: interviewData.interviewers,
      status: interviewData.status || 'scheduled',
      feedback: [],
      notes: interviewData.notes || '',
      recordingUrl: null,
      meetingLink: interviewData.meetingLink || null,
      reminder: {
        sent: false,
        sentAt: null
      }
    };

    return await db.create('interviews', interview);
  }

  static async findById(id) {
    return await db.findById('interviews', id);
  }

  static async findAll(filters = {}) {
    return await db.find('interviews', filters);
  }

  static async update(id, updates) {
    return await db.update('interviews', id, updates);
  }

  static async delete(id) {
    return await db.delete('interviews', id);
  }

  static async findByApplication(applicationId) {
    return await db.find('interviews', { applicationId });
  }

  static async findByInterviewer(interviewerId) {
    const allInterviews = db.find('interviews');
    return allInterviews.filter(interview =>
      interview.interviewers.includes(interviewerId)
    );
  }

  static async findByDateRange(startDate, endDate) {
    const allInterviews = db.find('interviews');
    return allInterviews.filter(interview => {
      const interviewDate = new Date(interview.scheduledAt);
      return interviewDate >= new Date(startDate) && interviewDate <= new Date(endDate);
    });
  }

  static async findByStatus(status) {
    return await db.find('interviews', { status });
  }

  static async updateStatus(id, status) {
    return await db.update('interviews', id, { status });
  }

  static async addFeedback(id, feedback) {
    const interview = await this.findById(id);
    if (!interview) return null;

    const newFeedback = {
      interviewerId: feedback.interviewerId,
      rating: feedback.rating,
      comments: feedback.comments || '',
      strengths: feedback.strengths || [],
      weaknesses: feedback.weaknesses || [],
      recommendation: feedback.recommendation,
      submittedAt: new Date().toISOString()
    };

    const existingFeedbackIndex = interview.feedback.findIndex(
      f => f.interviewerId === feedback.interviewerId
    );

    let updatedFeedback;
    if (existingFeedbackIndex > -1) {
      updatedFeedback = [...interview.feedback];
      updatedFeedback[existingFeedbackIndex] = newFeedback;
    } else {
      updatedFeedback = [...interview.feedback, newFeedback];
    }

    return await db.update('interviews', id, { feedback: updatedFeedback });
  }

  static async reschedule(id, newDate, reason = '') {
    const updates = {
      scheduledAt: newDate,
      status: 'rescheduled',
      notes: reason ? `Rescheduled: ${reason}` : 'Rescheduled'
    };

    return await db.update('interviews', id, updates);
  }

  static async markReminderSent(id) {
    return await db.update('interviews', id, {
      reminder: {
        sent: true,
        sentAt: new Date().toISOString()
      }
    });
  }

  static async getInterviewsWithDetails(filters = {}) {
    const interviews = await this.findAll(filters);

    return Promise.all(interviews.map(async (interview) => {
      const application = db.findById('applications', interview.applicationId);
      let candidate = null;
      let job = null;

      if (application) {
        candidate = db.findById('candidates', application.candidateId);
        job = db.findById('jobRequisitions', application.jobId);
      }

      const interviewers = interview.interviewers.map(id =>
        db.findById('users', id)
      ).filter(Boolean);

      return {
        ...interview,
        application,
        candidate,
        job,
        interviewerDetails: interviewers
      };
    }));
  }

  static async getUpcomingInterviews(userId = null) {
    const now = new Date();
    const allInterviews = await this.findAll({ status: 'scheduled' });

    let upcomingInterviews = allInterviews.filter(interview =>
      new Date(interview.scheduledAt) > now
    );

    if (userId) {
      upcomingInterviews = upcomingInterviews.filter(interview =>
        interview.interviewers.includes(userId)
      );
    }

    return upcomingInterviews.sort((a, b) =>
      new Date(a.scheduledAt) - new Date(b.scheduledAt)
    );
  }

  static async getInterviewStatistics(filters = {}) {
    const interviews = await this.findAll(filters);

    const stats = {
      total: interviews.length,
      scheduled: 0,
      completed: 0,
      cancelled: 0,
      noShow: 0,
      averageRating: 0,
      byType: {}
    };

    let totalRatings = 0;
    let ratingCount = 0;

    interviews.forEach(interview => {
      stats[interview.status] = (stats[interview.status] || 0) + 1;
      stats.byType[interview.type] = (stats.byType[interview.type] || 0) + 1;

      interview.feedback.forEach(feedback => {
        if (feedback.rating) {
          totalRatings += feedback.rating;
          ratingCount++;
        }
      });
    });

    stats.averageRating = ratingCount > 0 ? (totalRatings / ratingCount).toFixed(2) : 0;

    return stats;
  }
}

module.exports = Interview;