const db = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Application:
 *       type: object
 *       required:
 *         - candidateId
 *         - jobId
 *         - status
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated unique identifier
 *         application_code:
 *           type: string
 *           description: Human-readable application code (e.g., APPL-001)
 *         candidateId:
 *           type: string
 *           description: ID of the candidate
 *         jobId:
 *           type: string
 *           description: ID of the job requisition
 *         status:
 *           type: string
 *           enum: [applied, screening, interviewed, assessment, offer, hired, rejected, withdrawn]
 *           description: Application status
 *         stage:
 *           type: string
 *           enum: [application, phone-screen, technical-interview, final-interview, background-check, offer-negotiation]
 *           description: Current stage in the process
 *         appliedDate:
 *           type: string
 *           format: date-time
 *           description: Date when application was submitted
 *         source:
 *           type: string
 *           enum: [direct, referral, job-board, social-media, career-fair, other]
 *           description: How the candidate found the job
 *         coverLetter:
 *           type: string
 *           description: Candidate's cover letter
 *         resumeUrl:
 *           type: string
 *           description: URL to submitted resume
 *         customFields:
 *           type: object
 *           description: Custom application fields
 *         rating:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *           description: Overall candidate rating
 *         notes:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *               authorId:
 *                 type: string
 *               content:
 *                 type: string
 *               createdAt:
 *                 type: string
 *                 format: date-time
 *               isPrivate:
 *                 type: boolean
 *         interviews:
 *           type: array
 *           items:
 *             type: string
 *           description: Array of interview IDs
 *         documents:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               url:
 *                 type: string
 *               type:
 *                 type: string
 *               uploadedAt:
 *                 type: string
 *                 format: date-time
 *         rejectionReason:
 *           type: string
 *           description: Reason for rejection if applicable
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

class Application {
  /**
   * Generate next application code in format APPL-XXX
   */
  static async generateApplicationCode() {
    const allApplications = await db.find('applications');

    // Find the highest existing application number
    let maxNumber = 0;
    allApplications.forEach(application => {
      if (application.application_code) {
        const match = application.application_code.match(/APPL-(\d+)/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNumber) {
            maxNumber = num;
          }
        }
      }
    });

    // Generate next code
    const nextNumber = maxNumber + 1;
    const paddedNumber = String(nextNumber).padStart(3, '0');
    return `APPL-${paddedNumber}`;
  }

  static async create(applicationData) {
    const application = {
      application_code: await this.generateApplicationCode(),
      candidateId: applicationData.candidateId,
      jobRequisitionId: applicationData.jobRequisitionId || applicationData.jobId, // Support both field names
      status: applicationData.status || 'applied',
      appliedDate: applicationData.appliedDate || new Date().toISOString().split('T')[0], // DATE format
      source: applicationData.source || 'direct',
      coverLetter: applicationData.coverLetter || '',
      resumeUrl: applicationData.resumeUrl || null,
      notes: applicationData.notes || '',
      score: applicationData.score || null,
      feedback: applicationData.feedback || null,
      currentStage: applicationData.currentStage || 'Applied',
      nextStage: applicationData.nextStage || 'Screening',
      rejectionReason: applicationData.rejectionReason || null
    };

    return await db.create('applications', application);
  }

  static async findById(id) {
    return await db.findById('applications', id);
  }

  static async findAll(filters = {}) {
    return await db.find('applications', filters);
  }

  static async update(id, updates) {
    return await db.update('applications', id, updates);
  }

  static async delete(id) {
    return await db.delete('applications', id);
  }

  static async findByCandidate(candidateId) {
    return await db.find('applications', { candidateId });
  }

  static async findByJob(jobId) {
    return await db.find('applications', { jobRequisitionId: jobId });
  }

  static async findByJobRequisition(jobRequisitionId) {
    return await db.find('applications', { jobRequisitionId });
  }

  static async findByStatus(status) {
    return await db.find('applications', { status });
  }

  static async findByStage(stage) {
    return await db.find('applications', { stage });
  }

  static async updateStatus(id, status, rejectionReason = null) {
    const updates = { status };
    if (rejectionReason) {
      updates.rejectionReason = rejectionReason;
    }
    return await db.update('applications', id, updates);
  }

  static async updateStage(id, stage) {
    return await db.update('applications', id, { stage });
  }

  static async addNote(id, note) {
    const application = await this.findById(id);
    if (!application) return null;

    const newNote = {
      id: Date.now().toString(),
      authorId: note.authorId,
      content: note.content,
      createdAt: new Date().toISOString(),
      isPrivate: note.isPrivate || false
    };

    const notes = [...(application.notes || []), newNote];
    return await db.update('applications', id, { notes });
  }

  static async addDocument(id, document) {
    const application = await this.findById(id);
    if (!application) return null;

    const newDocument = {
      name: document.name,
      url: document.url,
      type: document.type,
      uploadedAt: new Date().toISOString()
    };

    const documents = [...(application.documents || []), newDocument];
    return await db.update('applications', id, { documents });
  }

  static async setRating(id, rating) {
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }
    return await db.update('applications', id, { rating });
  }

  static async getApplicationsPipeline(jobId) {
    const applications = await this.findByJob(jobId);

    const pipeline = {
      applied: [],
      screening: [],
      interviewed: [],
      assessment: [],
      offer: [],
      hired: [],
      rejected: []
    };

    applications.forEach(app => {
      if (pipeline[app.status]) {
        pipeline[app.status].push(app);
      }
    });

    return pipeline;
  }

  static async getApplicationsWithDetails(filters = {}) {
    const applications = await this.findAll(filters);

    return Promise.all(applications.map(async (app) => {
      const candidate = await db.findById('candidates', app.candidateId);
      const job = await db.findById('jobRequisitions', app.jobRequisitionId);

      return {
        ...app,
        candidate,
        job
      };
    }));
  }

  // Candidate Mapping specific methods
  static async checkExistingMapping(candidateId, jobRequisitionId) {
    const existing = await db.find('applications', {
      candidateId,
      jobRequisitionId
    });
    return existing.length > 0 ? existing[0] : null;
  }

  static async mapCandidates(jobRequisitionId, candidateIds, mappedBy) {
    const results = [];
    const errors = [];

    for (const candidateId of candidateIds) {
      try {
        // Check for duplicate mapping
        const existing = await this.checkExistingMapping(candidateId, jobRequisitionId);
        if (existing) {
          errors.push({
            candidateId,
            error: 'Candidate is already mapped to this requisition',
            existingApplicationId: existing.id
          });
          continue;
        }

        // Verify candidate exists
        const candidate = await db.findById('candidates', candidateId);
        if (!candidate) {
          errors.push({
            candidateId,
            error: 'Candidate not found'
          });
          continue;
        }

        // Verify job requisition exists
        const jobRequisition = await db.findById('jobRequisitions', jobRequisitionId);
        if (!jobRequisition) {
          errors.push({
            candidateId,
            error: 'Job requisition not found'
          });
          continue;
        }

        // Create application mapping
        const application = await this.create({
          candidateId,
          jobRequisitionId,
          status: 'applied',
          appliedDate: new Date().toISOString().split('T')[0],
          source: 'recruiter-mapping',
          currentStage: 'Applied',
          nextStage: 'Screening',
          notes: `Mapped by recruiter ${mappedBy} on ${new Date().toISOString()}`
        });

        results.push({
          applicationId: application.id,
          candidateId,
          candidate: candidate,
          jobRequisitionId,
          jobRequisition: jobRequisition
        });

      } catch (error) {
        errors.push({
          candidateId,
          error: error.message
        });
      }
    }

    return {
      success: results,
      errors,
      totalMapped: results.length,
      totalErrors: errors.length
    };
  }

  static async getMappingsForJob(jobRequisitionId) {
    const applications = await this.findByJobRequisition(jobRequisitionId);

    return Promise.all(applications.map(async (app) => {
      const candidate = await db.findById('candidates', app.candidateId);
      const jobRequisition = await db.findById('jobRequisitions', app.jobRequisitionId);

      return {
        applicationId: app.id,
        candidate: {
          id: candidate.id,
          firstName: candidate.firstName,
          lastName: candidate.lastName,
          email: candidate.email,
          phone: candidate.phone,
          primarySkills: candidate.primarySkills
        },
        jobRequisition: {
          id: jobRequisition.id,
          jobTitle: jobRequisition.jobTitle,
          department: jobRequisition.department
        },
        status: app.status,
        currentStage: app.currentStage,
        appliedDate: app.appliedDate,
        createdAt: app.createdAt
      };
    }));
  }

  static async searchMappings(filters = {}) {
    const { jobRequisitionId, candidateId, applicationId, candidateName, status } = filters;

    let query = {};
    if (jobRequisitionId) query.jobRequisitionId = jobRequisitionId;
    if (candidateId) query.candidateId = candidateId;
    if (applicationId) query.id = applicationId;
    if (status) query.status = status;

    const applications = await db.find('applications', query);

    let filteredApplications = applications;

    // Filter by candidate name if provided (need to join with candidates)
    if (candidateName) {
      const allApplicationsWithCandidates = await Promise.all(
        applications.map(async (app) => {
          const candidate = await db.findById('candidates', app.candidateId);
          return { ...app, candidate };
        })
      );

      filteredApplications = allApplicationsWithCandidates.filter(app => {
        const fullName = `${app.candidate.firstName} ${app.candidate.lastName}`.toLowerCase();
        return fullName.includes(candidateName.toLowerCase());
      });
    }

    // Add full details for final results
    return Promise.all(filteredApplications.map(async (app) => {
      const candidate = app.candidate || await db.findById('candidates', app.candidateId);
      const jobRequisition = await db.findById('jobRequisitions', app.jobRequisitionId);

      // Skip applications where candidate or job requisition is missing
      if (!candidate || !jobRequisition) {
        return null;
      }

      return {
        applicationId: app.id,
        candidate: {
          id: candidate.id,
          firstName: candidate.firstName,
          lastName: candidate.lastName,
          email: candidate.email,
          phone: candidate.phone
        },
        jobRequisition: {
          id: jobRequisition.id,
          jobTitle: jobRequisition.jobTitle,
          department: jobRequisition.department
        },
        status: app.status,
        currentStage: app.currentStage,
        appliedDate: app.appliedDate,
        createdAt: app.createdAt
      };
    })).then(results => results.filter(result => result !== null));
  }

  static async getApplicationsWithDetails(filters = {}) {
    const applications = await this.findAll(filters);
    return Promise.all(applications.map(async (app) => {
      let candidate = null;
      let job = null;
      try {
        if (app.candidateId) {
          candidate = await db.findById('candidates', app.candidateId);
        }
        const jobIdToFind = app.jobId || app.jobRequisitionId;
        if (jobIdToFind) {
          job = await db.findById('jobRequisitions', jobIdToFind);
        }
      } catch (error) {
        console.error('Error fetching application details:', error);
      }
      return {
        ...app,
        candidate,
        job
      };
    }));
  }
}

module.exports = Application;