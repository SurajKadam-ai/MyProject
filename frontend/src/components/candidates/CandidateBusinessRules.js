// Business Rules for Candidate Management

/**
 * Check if a candidate can be deleted
 * Rule: Cannot delete if candidate is mapped to any job requisition or has active applications
 */
export const canDeleteCandidate = (candidate) => {
  // Check if candidate is mapped to any job requisitions
  if (candidate.jobMappings && candidate.jobMappings.length > 0) {
    return {
      canDelete: false,
      reason: 'Candidate is mapped to active job requisitions'
    }
  }

  // Check if candidate has active applications
  if (candidate.applications && candidate.applications.length > 0) {
    const activeApplications = candidate.applications.filter(app =>
      !['rejected', 'withdrawn', 'hired'].includes(app.status)
    )

    if (activeApplications.length > 0) {
      return {
        canDelete: false,
        reason: 'Candidate has active applications in the system'
      }
    }
  }

  // Check if candidate status is active in any workflow
  const activeStatuses = ['screening', 'shortlisted', 'interview-scheduled', 'interviewed', 'offer']
  if (activeStatuses.includes(candidate.status)) {
    return {
      canDelete: false,
      reason: 'Candidate is currently active in recruitment workflow'
    }
  }

  return {
    canDelete: true,
    reason: null
  }
}

/**
 * Generate unique candidate ID
 * Format: CAND-YYYYMMDD-XXXX (where XXXX is random)
 */
export const generateCandidateId = () => {
  const today = new Date()
  const dateStr = today.getFullYear().toString() +
                  (today.getMonth() + 1).toString().padStart(2, '0') +
                  today.getDate().toString().padStart(2, '0')
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `CAND-${dateStr}-${randomStr}`
}

/**
 * Validate candidate data before save
 */
export const validateCandidateData = (candidateData) => {
  const errors = {}

  // Required fields
  if (!candidateData.firstName || candidateData.firstName.trim() === '') {
    errors.firstName = 'First name is required'
  }

  if (!candidateData.lastName || candidateData.lastName.trim() === '') {
    errors.lastName = 'Last name is required'
  }

  if (!candidateData.email || candidateData.email.trim() === '') {
    errors.email = 'Email is required'
  } else {
    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(candidateData.email)) {
      errors.email = 'Please enter a valid email address'
    }
  }

  // Phone validation (if provided)
  if (candidateData.phone && candidateData.phone.trim() !== '') {
    const phoneRegex = /^[+]?[\d\s\-\(\)]+$/
    if (!phoneRegex.test(candidateData.phone)) {
      errors.phone = 'Please enter a valid phone number'
    }
  }

  // Experience validation
  if (candidateData.experience && typeof candidateData.experience === 'number') {
    if (candidateData.experience < 0 || candidateData.experience > 50) {
      errors.experience = 'Experience should be between 0 and 50 years'
    }
  }

  // Skills validation
  if (candidateData.skills && Array.isArray(candidateData.skills)) {
    if (candidateData.skills.length > 20) {
      errors.skills = 'Maximum 20 skills allowed'
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Check if candidate status transition is valid
 */
export const isValidStatusTransition = (currentStatus, newStatus) => {
  const statusFlow = {
    'new': ['active', 'screening', 'rejected', 'on-hold'],
    'active': ['screening', 'rejected', 'on-hold', 'inactive'],
    'screening': ['shortlisted', 'rejected', 'on-hold'],
    'shortlisted': ['interview-scheduled', 'rejected', 'on-hold'],
    'interview-scheduled': ['interviewed', 'rejected', 'on-hold'],
    'interviewed': ['offer', 'rejected', 'on-hold'],
    'offer': ['hired', 'rejected', 'on-hold'],
    'rejected': ['active'], // Can reactivate rejected candidates
    'on-hold': ['active', 'screening', 'rejected'], // Can resume from hold
    'hired': [], // Terminal status
    'inactive': ['active'] // Can reactivate
  }

  const allowedTransitions = statusFlow[currentStatus] || []
  return allowedTransitions.includes(newStatus)
}

/**
 * Get allowed actions for a candidate based on their current state
 */
export const getAllowedActions = (candidate) => {
  const actions = {
    view: true,
    edit: true,
    delete: false,
    activate: false,
    deactivate: false,
    addToJob: true,
    removeFromJob: false
  }

  // Check delete permission
  const deleteCheck = canDeleteCandidate(candidate)
  actions.delete = deleteCheck.canDelete

  // Check activation/deactivation
  if (candidate.status === 'inactive') {
    actions.activate = true
    actions.deactivate = false
  } else {
    actions.activate = false
    actions.deactivate = candidate.status !== 'hired' // Can't deactivate hired candidates
  }

  // Check job mapping permissions
  if (candidate.jobMappings && candidate.jobMappings.length > 0) {
    actions.removeFromJob = true
  }

  // Hired candidates have limited actions
  if (candidate.status === 'hired') {
    actions.edit = false
    actions.addToJob = false
    actions.deactivate = false
  }

  return actions
}

/**
 * Format candidate display name
 */
export const formatCandidateName = (candidate) => {
  return `${candidate.firstName} ${candidate.lastName}`.trim()
}

/**
 * Get candidate status display info
 */
export const getStatusDisplayInfo = (status) => {
  const statusMap = {
    'new': { label: 'New', color: 'blue', priority: 1 },
    'active': { label: 'Active', color: 'green', priority: 2 },
    'screening': { label: 'Screening', color: 'yellow', priority: 3 },
    'shortlisted': { label: 'Shortlisted', color: 'purple', priority: 4 },
    'interview-scheduled': { label: 'Interview Scheduled', color: 'blue', priority: 5 },
    'interviewed': { label: 'Interviewed', color: 'orange', priority: 6 },
    'offer': { label: 'Offer Extended', color: 'green', priority: 7 },
    'hired': { label: 'Hired', color: 'green', priority: 8 },
    'rejected': { label: 'Rejected', color: 'red', priority: 0 },
    'on-hold': { label: 'On Hold', color: 'gray', priority: 0 },
    'inactive': { label: 'Inactive', color: 'gray', priority: 0 }
  }

  return statusMap[status] || { label: 'Unknown', color: 'gray', priority: 0 }
}

/**
 * Check if candidate profile is complete
 */
export const isProfileComplete = (candidate) => {
  const requiredFields = [
    'firstName',
    'lastName',
    'email',
    'phone',
    'skills',
    'experience'
  ]

  const completionChecks = {
    hasBasicInfo: requiredFields.every(field =>
      candidate[field] && candidate[field].toString().trim() !== ''
    ),
    hasAddress: candidate.address &&
                candidate.address.city &&
                candidate.address.state &&
                candidate.address.country,
    hasSkills: candidate.skills &&
               (Array.isArray(candidate.skills) ? candidate.skills.length > 0 : candidate.skills.trim() !== ''),
    hasExperience: candidate.experience !== undefined && candidate.experience !== null
  }

  const completionScore = Object.values(completionChecks).filter(Boolean).length
  const totalChecks = Object.keys(completionChecks).length

  return {
    isComplete: completionScore === totalChecks,
    score: Math.round((completionScore / totalChecks) * 100),
    missing: Object.entries(completionChecks)
      .filter(([key, value]) => !value)
      .map(([key]) => key)
  }
}