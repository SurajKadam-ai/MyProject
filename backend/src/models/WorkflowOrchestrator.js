const Application = require('./Application');
const Interview = require('./Interview');
const JobRequisition = require('./JobRequisition');
const Candidate = require('./Candidate');
const AuditLog = require('./AuditLog');

/**
 * Workflow Orchestrator
 * Manages end-to-end workflow: Job Requisition → Candidate Creation → Candidate Mapping →
 * Screening → Interviews → Offer → Pre-Onboarding → Joining
 *
 * Automatically propagates status updates across related entities
 */

class WorkflowOrchestrator {
  // Define workflow stages and valid transitions
  static WORKFLOW_STAGES = {
    NEW: 'New',
    SCREENING: 'Screening',
    INTERVIEW: 'Interview',
    OFFER: 'Offer',
    PRE_ONBOARDING: 'Pre-Onboarding',
    JOINED: 'Joined',
    REJECTED: 'Rejected',
    WITHDRAWN: 'Withdrawn'
  };

  static APPLICATION_STATUS = {
    APPLIED: 'applied',
    SCREENING: 'screening',
    INTERVIEWING: 'interviewing',
    ASSESSMENT: 'assessment',
    OFFER: 'offer',
    HIRED: 'hired',
    REJECTED: 'rejected',
    WITHDRAWN: 'withdrawn'
  };

  /**
   * Create a new application workflow
   * This is called when a candidate is mapped to a job requisition
   */
  static async initiateWorkflow(candidateId, jobRequisitionId, userId, metadata = {}) {
    try {
      // Create application
      const application = await Application.create({
        candidateId,
        jobRequisitionId,
        status: this.APPLICATION_STATUS.APPLIED,
        currentStage: this.WORKFLOW_STAGES.NEW,
        nextStage: this.WORKFLOW_STAGES.SCREENING,
        source: metadata.source || 'recruiter-mapping',
        notes: `Workflow initiated by user ${userId}`
      });

      // Log workflow initiation
      await AuditLog.create({
        action: 'create',
        resource: 'workflow',
        resourceId: application.id,
        userId,
        details: JSON.stringify({
          stage: this.WORKFLOW_STAGES.NEW,
          candidateId,
          jobRequisitionId,
          message: 'Application workflow initiated'
        }),
        ipAddress: metadata.ipAddress,
        userAgent: metadata.userAgent
      });

      // Update candidate status
      await Candidate.update(candidateId, { status: 'In Progress' });

      return {
        success: true,
        applicationId: application.id,
        currentStage: this.WORKFLOW_STAGES.NEW,
        nextStage: this.WORKFLOW_STAGES.SCREENING
      };
    } catch (error) {
      console.error('Workflow initiation error:', error);
      throw error;
    }
  }

  /**
   * Transition workflow to next stage
   */
  static async transitionToStage(applicationId, newStage, userId, metadata = {}) {
    try {
      const application = await Application.findById(applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      const oldStage = application.currentStage;
      const newStatus = this.getStatusFromStage(newStage);

      // Update application
      await Application.update(applicationId, {
        currentStage: newStage,
        nextStage: this.getNextStage(newStage),
        status: newStatus
      });

      // Log transition
      await AuditLog.create({
        action: 'update',
        resource: 'workflow',
        resourceId: applicationId,
        userId,
        details: JSON.stringify({
          oldStage,
          newStage,
          oldStatus: application.status,
          newStatus,
          message: `Workflow transitioned from ${oldStage} to ${newStage}`
        }),
        ipAddress: metadata.ipAddress,
        userAgent: metadata.userAgent
      });

      // Propagate status to related entities
      await this.propagateStatusUpdates(applicationId, newStage, newStatus);

      return {
        success: true,
        applicationId,
        oldStage,
        newStage,
        currentStatus: newStatus
      };
    } catch (error) {
      console.error('Workflow transition error:', error);
      throw error;
    }
  }

  /**
   * Handle screening completion
   */
  static async completeScreening(applicationId, decision, userId, metadata = {}) {
    try {
      const application = await Application.findById(applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      if (decision === 'shortlist') {
        // Move to interview stage
        await this.transitionToStage(applicationId, this.WORKFLOW_STAGES.INTERVIEW, userId, metadata);

        // Update application status
        await Application.update(applicationId, {
          status: this.APPLICATION_STATUS.SCREENING,
          feedback: metadata.feedback || null
        });
      } else if (decision === 'reject') {
        // Move to rejected
        await this.rejectApplication(applicationId, userId, metadata.reason || 'Failed screening', metadata);
      } else if (decision === 'hold') {
        // Keep in screening but mark on hold
        await Application.update(applicationId, {
          status: 'on_hold',
          notes: metadata.reason || 'On hold after screening'
        });
      }

      return { success: true, decision, applicationId };
    } catch (error) {
      console.error('Complete screening error:', error);
      throw error;
    }
  }

  /**
   * Handle interview completion
   */
  static async completeInterview(interviewId, recommendation, userId, metadata = {}) {
    try {
      const interview = await Interview.findById(interviewId);
      if (!interview) {
        throw new Error('Interview not found');
      }

      const application = await Application.findById(interview.applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      // Update interview status
      await Interview.update(interviewId, {
        status: 'completed',
        recommendation,
        feedback: metadata.feedback || null,
        rating: metadata.rating || null
      });

      // Handle different recommendations
      if (recommendation === 'select' || recommendation === 'proceed') {
        // Check if more rounds needed
        const allInterviews = await Interview.findByApplication(interview.applicationId);
        const completedInterviews = allInterviews.filter(i => i.status === 'completed');

        if (metadata.finalRound) {
          // Move to offer stage
          await this.transitionToStage(application.id, this.WORKFLOW_STAGES.OFFER, userId, metadata);
        } else {
          // Update status to interviewing
          await Application.update(application.id, {
            status: this.APPLICATION_STATUS.INTERVIEWING
          });
        }
      } else if (recommendation === 'reject') {
        // Reject application
        await this.rejectApplication(application.id, userId, metadata.reason || 'Failed interview', metadata);
      } else if (recommendation === 'hold') {
        // Put on hold
        await Application.update(application.id, {
          status: 'on_hold',
          notes: metadata.reason || 'On hold after interview'
        });
      }

      // Log completion
      await AuditLog.create({
        action: 'update',
        resource: 'interview',
        resourceId: interviewId,
        userId,
        details: JSON.stringify({
          status: 'completed',
          recommendation,
          applicationId: application.id
        }),
        ipAddress: metadata.ipAddress,
        userAgent: metadata.userAgent
      });

      return { success: true, interviewId, recommendation };
    } catch (error) {
      console.error('Complete interview error:', error);
      throw error;
    }
  }

  /**
   * Handle offer acceptance
   */
  static async acceptOffer(applicationId, userId, metadata = {}) {
    try {
      const application = await Application.findById(applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      // Update application to hired
      await Application.update(applicationId, {
        status: this.APPLICATION_STATUS.OFFER,
        currentStage: this.WORKFLOW_STAGES.OFFER,
        nextStage: this.WORKFLOW_STAGES.PRE_ONBOARDING
      });

      // Update candidate status
      await Candidate.update(application.candidateId, {
        status: 'Offered'
      });

      // Log offer acceptance
      await AuditLog.create({
        action: 'update',
        resource: 'offer',
        resourceId: applicationId,
        userId,
        details: JSON.stringify({
          action: 'offer_accepted',
          candidateId: application.candidateId,
          jobRequisitionId: application.jobRequisitionId
        }),
        ipAddress: metadata.ipAddress,
        userAgent: metadata.userAgent
      });

      return { success: true, applicationId, status: 'offer_accepted' };
    } catch (error) {
      console.error('Accept offer error:', error);
      throw error;
    }
  }

  /**
   * Handle candidate joining
   */
  static async completeJoining(applicationId, userId, actualJoiningDate, metadata = {}) {
    try {
      const application = await Application.findById(applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      // Update application to hired
      await Application.update(applicationId, {
        status: this.APPLICATION_STATUS.HIRED,
        currentStage: this.WORKFLOW_STAGES.JOINED,
        nextStage: null // Workflow complete
      });

      // Update candidate status
      await Candidate.update(application.candidateId, {
        status: 'Hired'
      });

      // Update job requisition filled positions
      const jobRequisition = await JobRequisition.findById(application.jobRequisitionId);
      if (jobRequisition) {
        const filledPositions = (jobRequisition.filledPositions || 0) + 1;
        await JobRequisition.update(application.jobRequisitionId, {
          filledPositions
        });

        // If all positions filled, close the requisition
        if (filledPositions >= jobRequisition.numberOfPositions) {
          await JobRequisition.update(application.jobRequisitionId, {
            requisitionStatus: 'Closed'
          });
        }
      }

      // Log joining
      await AuditLog.create({
        action: 'update',
        resource: 'joining',
        resourceId: applicationId,
        userId,
        details: JSON.stringify({
          action: 'candidate_joined',
          actualJoiningDate,
          candidateId: application.candidateId,
          jobRequisitionId: application.jobRequisitionId
        }),
        ipAddress: metadata.ipAddress,
        userAgent: metadata.userAgent
      });

      return { success: true, applicationId, status: 'joined' };
    } catch (error) {
      console.error('Complete joining error:', error);
      throw error;
    }
  }

  /**
   * Reject application
   */
  static async rejectApplication(applicationId, userId, reason, metadata = {}) {
    try {
      const application = await Application.findById(applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      // Update application
      await Application.update(applicationId, {
        status: this.APPLICATION_STATUS.REJECTED,
        currentStage: this.WORKFLOW_STAGES.REJECTED,
        nextStage: null,
        rejectionReason: reason
      });

      // Update candidate status
      await Candidate.update(application.candidateId, {
        status: 'Rejected'
      });

      // Log rejection
      await AuditLog.create({
        action: 'update',
        resource: 'application',
        resourceId: applicationId,
        userId,
        details: JSON.stringify({
          action: 'rejected',
          reason,
          candidateId: application.candidateId
        }),
        ipAddress: metadata.ipAddress,
        userAgent: metadata.userAgent
      });

      return { success: true, applicationId, status: 'rejected' };
    } catch (error) {
      console.error('Reject application error:', error);
      throw error;
    }
  }

  /**
   * Withdraw application (by candidate)
   */
  static async withdrawApplication(applicationId, reason, metadata = {}) {
    try {
      const application = await Application.findById(applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      await Application.update(applicationId, {
        status: this.APPLICATION_STATUS.WITHDRAWN,
        currentStage: this.WORKFLOW_STAGES.WITHDRAWN,
        nextStage: null,
        notes: `Withdrawn by candidate. Reason: ${reason}`
      });

      // Update candidate status
      await Candidate.update(application.candidateId, {
        status: 'Withdrawn'
      });

      return { success: true, applicationId, status: 'withdrawn' };
    } catch (error) {
      console.error('Withdraw application error:', error);
      throw error;
    }
  }

  /**
   * Get workflow status for an application
   */
  static async getWorkflowStatus(applicationId) {
    try {
      const application = await Application.findById(applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      const candidate = await Candidate.findById(application.candidateId);
      const jobRequisition = await JobRequisition.findById(application.jobRequisitionId);
      const interviews = await Interview.findByApplication(applicationId);

      return {
        applicationId: application.id,
        currentStage: application.currentStage,
        nextStage: application.nextStage,
        status: application.status,
        candidate: {
          id: candidate.id,
          name: `${candidate.firstName} ${candidate.lastName}`,
          status: candidate.status
        },
        jobRequisition: {
          id: jobRequisition.id,
          jobTitle: jobRequisition.jobTitle,
          status: jobRequisition.requisitionStatus
        },
        interviews: interviews.map(i => ({
          id: i.id,
          status: i.status,
          scheduledDate: i.scheduledDate,
          recommendation: i.recommendation
        })),
        timeline: await this.getWorkflowTimeline(applicationId)
      };
    } catch (error) {
      console.error('Get workflow status error:', error);
      throw error;
    }
  }

  /**
   * Get workflow timeline (audit trail)
   */
  static async getWorkflowTimeline(applicationId) {
    try {
      const auditLogs = await AuditLog.findByEntity('workflow', applicationId);
      const appLogs = await AuditLog.findByEntity('application', applicationId);

      const allLogs = [...auditLogs, ...appLogs].sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
      );

      return allLogs.map(log => ({
        date: log.createdAt,
        action: log.action,
        details: log.details,
        user: log.userId
      }));
    } catch (error) {
      console.error('Get workflow timeline error:', error);
      return [];
    }
  }

  /**
   * Helper: Get status from stage
   */
  static getStatusFromStage(stage) {
    const mapping = {
      [this.WORKFLOW_STAGES.NEW]: this.APPLICATION_STATUS.APPLIED,
      [this.WORKFLOW_STAGES.SCREENING]: this.APPLICATION_STATUS.SCREENING,
      [this.WORKFLOW_STAGES.INTERVIEW]: this.APPLICATION_STATUS.INTERVIEWING,
      [this.WORKFLOW_STAGES.OFFER]: this.APPLICATION_STATUS.OFFER,
      [this.WORKFLOW_STAGES.PRE_ONBOARDING]: this.APPLICATION_STATUS.OFFER,
      [this.WORKFLOW_STAGES.JOINED]: this.APPLICATION_STATUS.HIRED,
      [this.WORKFLOW_STAGES.REJECTED]: this.APPLICATION_STATUS.REJECTED,
      [this.WORKFLOW_STAGES.WITHDRAWN]: this.APPLICATION_STATUS.WITHDRAWN
    };
    return mapping[stage] || this.APPLICATION_STATUS.APPLIED;
  }

  /**
   * Helper: Get next stage
   */
  static getNextStage(currentStage) {
    const progression = {
      [this.WORKFLOW_STAGES.NEW]: this.WORKFLOW_STAGES.SCREENING,
      [this.WORKFLOW_STAGES.SCREENING]: this.WORKFLOW_STAGES.INTERVIEW,
      [this.WORKFLOW_STAGES.INTERVIEW]: this.WORKFLOW_STAGES.OFFER,
      [this.WORKFLOW_STAGES.OFFER]: this.WORKFLOW_STAGES.PRE_ONBOARDING,
      [this.WORKFLOW_STAGES.PRE_ONBOARDING]: this.WORKFLOW_STAGES.JOINED,
      [this.WORKFLOW_STAGES.JOINED]: null,
      [this.WORKFLOW_STAGES.REJECTED]: null,
      [this.WORKFLOW_STAGES.WITHDRAWN]: null
    };
    return progression[currentStage] || null;
  }

  /**
   * Propagate status updates to related entities
   */
  static async propagateStatusUpdates(applicationId, newStage, newStatus) {
    try {
      const application = await Application.findById(applicationId);
      if (!application) return;

      // Update candidate status based on application stage
      const candidateStatusMap = {
        [this.WORKFLOW_STAGES.NEW]: 'New',
        [this.WORKFLOW_STAGES.SCREENING]: 'Screening',
        [this.WORKFLOW_STAGES.INTERVIEW]: 'Interview Scheduled',
        [this.WORKFLOW_STAGES.OFFER]: 'Offered',
        [this.WORKFLOW_STAGES.PRE_ONBOARDING]: 'Pre-Onboarding',
        [this.WORKFLOW_STAGES.JOINED]: 'Hired',
        [this.WORKFLOW_STAGES.REJECTED]: 'Rejected',
        [this.WORKFLOW_STAGES.WITHDRAWN]: 'Withdrawn'
      };

      if (candidateStatusMap[newStage]) {
        await Candidate.update(application.candidateId, {
          status: candidateStatusMap[newStage]
        });
      }

      // If hired, update job requisition filled positions
      if (newStage === this.WORKFLOW_STAGES.JOINED) {
        const job = await JobRequisition.findById(application.jobRequisitionId);
        if (job) {
          const filledPositions = (job.filledPositions || 0) + 1;
          await JobRequisition.update(application.jobRequisitionId, {
            filledPositions
          });
        }
      }
    } catch (error) {
      console.error('Propagate status updates error:', error);
    }
  }
}

module.exports = WorkflowOrchestrator;
