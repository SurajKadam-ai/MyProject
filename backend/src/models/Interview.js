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
      interviewerId: interviewData.interviewerId, // Database uses singular interviewerId
      scheduledDate: interviewData.scheduledDate, // Database uses scheduledDate (datetime)
      duration: interviewData.duration || 60,
      type: interviewData.type,
      status: interviewData.status || 'scheduled',
      location: interviewData.location || '',
      feedback: interviewData.feedback || null,
      rating: interviewData.rating || null,
      recommendation: interviewData.recommendation || null,
      notes: interviewData.notes || ''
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
    const allInterviews = await db.find('interviews');
    return allInterviews.filter(interview =>
      interview.interviewerId === interviewerId
    );
  }

  static async findByDateRange(startDate, endDate) {
    const allInterviews = await db.find('interviews');
    return allInterviews.filter(interview => {
      const interviewDate = new Date(interview.scheduledDate);
      return interviewDate >= new Date(startDate) && interviewDate <= new Date(endDate);
    });
  }

  static async findByStatus(status) {
    return await db.find('interviews', { status });
  }

  static async updateStatus(id, status) {
    return await db.update('interviews', id, { status });
  }

  static async addFeedback(id, feedbackData) {
    const interview = await this.findById(id);
    if (!interview) return null;

    // Update rating, feedback text, and recommendation directly (database has these as separate fields)
    const updates = {
      rating: feedbackData.rating || interview.rating,
      feedback: feedbackData.comments || feedbackData.feedback || interview.feedback,
      recommendation: feedbackData.recommendation || interview.recommendation
    };

    return await db.update('interviews', id, updates);
  }

  static async reschedule(id, newDate, reason = '') {
    const updates = {
      scheduledDate: newDate,
      status: 'rescheduled',
      notes: reason ? `Rescheduled: ${reason}` : 'Rescheduled'
    };

    return await db.update('interviews', id, updates);
  }

  // Reminder tracking would require additional database fields
  // This method is commented out as the database doesn't have reminder fields
  // static async markReminderSent(id) {
  //   return await db.update('interviews', id, {
  //     reminderSent: true,
  //     reminderSentAt: new Date().toISOString()
  //   });
  // }

  static async getInterviewsWithDetails(filters = {}) {
    const interviews = await this.findAll(filters);

    return Promise.all(interviews.map(async (interview) => {
      let application = null;
      let candidate = null;
      let job = null;
      let interviewer = null;

      try {
        // Fetch application if applicationId exists
        if (interview.applicationId) {
          application = await db.findById('applications', interview.applicationId);
        }

        // Fetch candidate and job if application exists
        if (application) {
          if (application.candidateId) {
            candidate = await db.findById('candidates', application.candidateId);
          }
          const jobIdToFind = application.jobId || application.jobRequisitionId;
          if (jobIdToFind) {
            job = await db.findById('jobRequisitions', jobIdToFind);
          }
        }

        // Fetch interviewer (database uses interviewerId, not interviewers array)
        if (interview.interviewerId) {
          interviewer = await db.findById('users', interview.interviewerId);
        }
      } catch (error) {
        console.error('Error fetching interview details:', error);
      }

      return {
        ...interview,
        candidateName: candidate ? `${candidate.firstName} ${candidate.lastName}` : 'N/A',
        jobTitle: job ? job.jobTitle : 'N/A',
        application,
        candidate,
        job,
        interviewer: interviewer || null,
        interviewerName: interviewer ? `${interviewer.firstName} ${interviewer.lastName}` : 'N/A'
      };
    }));
  }

  static async getUpcomingInterviews(userId = null) {
    const now = new Date();
    const allInterviews = await this.findAll({ status: 'scheduled' });

    let upcomingInterviews = allInterviews.filter(interview =>
      new Date(interview.scheduledDate) > now
    );

    if (userId) {
      upcomingInterviews = upcomingInterviews.filter(interview =>
        interview.interviewerId === userId
      );
    }

    return upcomingInterviews.sort((a, b) =>
      new Date(a.scheduledDate) - new Date(b.scheduledDate)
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

      // Rating is a direct field in database, not nested in feedback array
      if (interview.rating) {
        totalRatings += interview.rating;
        ratingCount++;
      }
    });

    stats.averageRating = ratingCount > 0 ? (totalRatings / ratingCount).toFixed(2) : 0;

    return stats;
  }
}

module.exports = Interview;
