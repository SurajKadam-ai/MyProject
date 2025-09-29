const db = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     JobRequisition:
 *       type: object
 *       required:
 *         - jobTitle
 *         - requisitionDate
 *         - requisitionStatus
 *         - department
 *         - requisitionOwner
 *         - jobType
 *         - employmentCategory
 *         - location
 *         - numberOfPositions
 *         - jobDescription
 *         - requiredSkills
 *         - experienceRequired
 *         - priority
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated unique identifier (Requisition ID)
 *         jobTitle:
 *           type: string
 *           description: Job title (5-100 chars, alphanumeric & spaces, must start with letter)
 *         requisitionDate:
 *           type: string
 *           format: date
 *           description: Requisition date (mandatory, cannot be in future)
 *         requisitionStatus:
 *           type: string
 *           enum: [Draft, Pending Approval, Approved, Rejected, On Hold, Cancelled]
 *           description: Requisition status
 *         department:
 *           type: string
 *           description: Department from HRIS master
 *         requisitionOwner:
 *           type: string
 *           description: ID of requisition owner (active employee)
 *         jobType:
 *           type: string
 *           enum: [Full-time, Part-time, Hourly]
 *           description: Job type
 *         employmentCategory:
 *           type: string
 *           enum: [Employee, Contract, Internship]
 *           description: Employment category
 *         location:
 *           type: string
 *           enum: [USA, India]
 *           description: Job location
 *         numberOfPositions:
 *           type: number
 *           minimum: 1
 *           maximum: 999
 *           description: Number of positions
 *         salaryMin:
 *           type: number
 *           minimum: 0
 *           description: Minimum salary (optional, positive)
 *         salaryMax:
 *           type: number
 *           minimum: 0
 *           description: Maximum salary (optional, must be >= salaryMin)
 *         jobDescription:
 *           type: string
 *           description: Rich text job description (50-5000 chars)
 *         requiredSkills:
 *           type: string
 *           description: Required skills (2-2000 chars, comma-separated)
 *         experienceRequired:
 *           type: number
 *           minimum: 0
 *           maximum: 99
 *           description: Experience required in years
 *         expectedJoiningDate:
 *           type: string
 *           format: date
 *           description: Expected joining date (optional, must be >= requisitionDate)
 *         priority:
 *           type: string
 *           enum: [High, Medium, Low]
 *           description: Priority level
 *         comments:
 *           type: string
 *           maxLength: 1000
 *           description: Comments (optional, 0-1000 chars)
 *         projectClientName:
 *           type: string
 *           maxLength: 20
 *           description: Project/Client name (optional, 0-20 chars)
 *         recommendedInterviewPanel:
 *           type: string
 *           description: Recommended interview panel (optional, 5-30 chars)
 *         recruiterAssigned:
 *           type: string
 *           description: ID of assigned recruiter
 *         attachments:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               filename:
 *                 type: string
 *               path:
 *                 type: string
 *               size:
 *                 type: number
 *               type:
 *                 type: string
 *           description: Document attachments (PDF/DOCX/TXT, max 5MB each, 25MB total)
 *         candidatesMapped:
 *           type: number
 *           default: 0
 *           description: Number of candidates mapped to this requisition
 *         lastUpdatedDate:
 *           type: string
 *           format: date-time
 *           description: Last updated timestamp
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

class JobRequisition {
  static async create(jobData) {
    const job = {
      jobTitle: jobData.jobTitle,
      requisitionDate: jobData.requisitionDate || new Date().toISOString().split('T')[0],
      requisitionStatus: jobData.requisitionStatus || 'Draft',
      department: jobData.department,
      requisitionOwner: jobData.requisitionOwner,
      jobType: jobData.jobType,
      employmentCategory: jobData.employmentCategory,
      location: jobData.location,
      numberOfPositions: jobData.numberOfPositions,
      salaryMin: jobData.salaryMin || null,
      salaryMax: jobData.salaryMax || null,
      jobDescription: jobData.jobDescription,
      requiredSkills: jobData.requiredSkills,
      experienceRequired: jobData.experienceRequired,
      expectedJoiningDate: jobData.expectedJoiningDate || null,
      priority: jobData.priority || 'Medium',
      comments: jobData.comments || null,
      projectClientName: jobData.projectClientName || null,
      recommendedInterviewPanel: jobData.recommendedInterviewPanel || null,
      recruiterAssigned: jobData.recruiterAssigned || null,
      attachments: jobData.attachments ? JSON.stringify(jobData.attachments) : null,
      candidatesMapped: 0,
      lastUpdatedDate: new Date(),
      createdBy: jobData.createdBy
    };

    return await db.create('jobRequisitions', job);
  }

  static async findById(id) {
    return await db.findById('jobRequisitions', id);
  }

  static async findAll(filters = {}) {
    return await db.find('jobRequisitions', filters);
  }

  static async update(id, updates) {
    const updateData = {
      ...updates,
      lastUpdatedDate: new Date().toISOString()
    };
    return await db.update('jobRequisitions', id, updateData);
  }

  static async delete(id) {
    return await db.delete('jobRequisitions', id);
  }

  static async findByRequisitionOwner(ownerId) {
    return await db.find('jobRequisitions', { requisitionOwner: ownerId });
  }

  static async findByRecruiter(recruiterId) {
    return await db.find('jobRequisitions', { recruiterAssigned: recruiterId });
  }

  static async findByStatus(status) {
    return await db.find('jobRequisitions', { requisitionStatus: status });
  }

  static async findByDepartment(department) {
    return await db.find('jobRequisitions', { department });
  }

  static async getActiveJobs() {
    return await db.find('jobRequisitions', { requisitionStatus: 'Approved' });
  }

  static async updateCandidateCount(id, count) {
    return this.update(id, { candidatesMapped: count });
  }

  static async canDelete(id) {
    const job = await this.findById(id);
    return job && job.candidatesMapped === 0;
  }

  static async validateStatusTransition(currentStatus, newStatus) {
    const validTransitions = {
      'Draft': ['Pending Approval'],
      'Pending Approval': ['Approved', 'Rejected'],
      'Approved': ['On Hold', 'Cancelled'],
      'Rejected': ['Draft'],
      'On Hold': ['Approved', 'Cancelled'],
      'Cancelled': []
    };

    return validTransitions[currentStatus]?.includes(newStatus) || false;
  }

  static async updateStatus(id, newStatus, userId) {
    const requisition = await this.findById(id);
    if (!requisition) {
      throw new Error('Job requisition not found');
    }

    const isValidTransition = await this.validateStatusTransition(requisition.requisitionStatus, newStatus);
    if (!isValidTransition) {
      throw new Error(`Invalid status transition from ${requisition.requisitionStatus} to ${newStatus}`);
    }

    const updates = {
      requisitionStatus: newStatus,
      lastUpdatedDate: new Date()
    };

    return await this.update(id, updates);
  }

  static async findWithFilters(filters = {}) {
    let query = {};

    if (filters.jobTitle) {
      query.jobTitle = { $regex: filters.jobTitle };
    }
    if (filters.department) {
      query.department = filters.department;
    }
    if (filters.location) {
      query.location = filters.location;
    }
    if (filters.jobType) {
      query.jobType = filters.jobType;
    }
    if (filters.employmentCategory) {
      query.employmentCategory = filters.employmentCategory;
    }
    if (filters.requisitionStatus) {
      query.requisitionStatus = filters.requisitionStatus;
    }
    if (filters.priority) {
      query.priority = filters.priority;
    }
    if (filters.requisitionOwner) {
      query.requisitionOwner = filters.requisitionOwner;
    }
    if (filters.recruiterAssigned) {
      query.recruiterAssigned = filters.recruiterAssigned;
    }
    if (filters.dateFrom && filters.dateTo) {
      query.requisitionDate = { $gte: filters.dateFrom, $lte: filters.dateTo };
    }
    if (filters.expectedJoiningDateFrom && filters.expectedJoiningDateTo) {
      query.expectedJoiningDate = { $gte: filters.expectedJoiningDateFrom, $lte: filters.expectedJoiningDateTo };
    }

    return await db.find('jobRequisitions', query);
  }

  static async canDelete(id) {
    const job = await this.findById(id);
    return job && job.candidatesMapped === 0;
  }

  static async canEdit(id, userId) {
    const job = await this.findById(id);
    if (!job) return false;

    // Only creator can edit while in Draft status
    if (job.requisitionStatus === 'Draft') {
      return job.createdBy === userId || job.requisitionOwner === userId;
    }

    return false;
  }

  static async addAttachment(id, attachment) {
    const job = await this.findById(id);
    if (!job) {
      throw new Error('Job requisition not found');
    }

    let attachments = [];
    if (job.attachments) {
      attachments = typeof job.attachments === 'string' ? JSON.parse(job.attachments) : job.attachments;
    }

    attachments.push(attachment);

    return await this.update(id, {
      attachments: JSON.stringify(attachments),
      lastUpdatedDate: new Date()
    });
  }

  static async removeAttachment(id, attachmentId) {
    const job = await this.findById(id);
    if (!job) {
      throw new Error('Job requisition not found');
    }

    let attachments = [];
    if (job.attachments) {
      attachments = typeof job.attachments === 'string' ? JSON.parse(job.attachments) : job.attachments;
    }

    attachments = attachments.filter(att => att.id !== attachmentId);

    return await this.update(id, {
      attachments: JSON.stringify(attachments),
      lastUpdatedDate: new Date()
    });
  }
}

module.exports = JobRequisition;