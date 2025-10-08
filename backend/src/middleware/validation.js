const { body, param, query, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    console.log('Request body:', JSON.stringify(req.body, null, 2));

    const errorDetails = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value,
      location: error.location
    }));

    console.log('Validation failed:', JSON.stringify(errorDetails, null, 2));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorDetails
    });
  }

  next();
};

const userValidation = {
  register: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
    body('firstName')
      .trim()
      .isLength({ min: 1 })
      .withMessage('First name is required'),
    body('lastName')
      .trim()
      .isLength({ min: 1 })
      .withMessage('Last name is required'),
    body('role')
      .isIn(['admin', 'hr_manager', 'recruiter', 'interviewer', 'hiring_manager'])
      .withMessage('Valid role is required'),
    body('department')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('Department cannot be empty if provided'),
    handleValidationErrors
  ],

  login: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('password')
      .notEmpty()
      .withMessage('Password is required'),
    handleValidationErrors
  ],

  update: [
    body('email')
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('firstName')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('First name cannot be empty'),
    body('lastName')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('Last name cannot be empty'),
    body('role')
      .optional()
      .isIn(['admin', 'hr_manager', 'recruiter', 'interviewer', 'hiring_manager'])
      .withMessage('Valid role is required'),
    handleValidationErrors
  ]
};

const jobValidation = {
  create: [
    body('jobTitle')
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage('Job Title is required.')
      .matches(/^[a-zA-Z][a-zA-Z0-9\s]*$/)
      .withMessage('Job Title is required.'),
    body('requisitionDate')
      .isISO8601()
      .withMessage('Valid requisition date is required.')
      .custom((value) => {
        const reqDate = new Date(value);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        if (reqDate > today) {
          throw new Error('Requisition Date cannot be in the future.');
        }
        return true;
      }),
    body('requisitionStatus')
      .isIn(['Draft', 'Pending Approval', 'Approved', 'Rejected', 'On Hold', 'Cancelled'])
      .withMessage('Valid requisition status is required.'),
    body('department')
      .trim()
      .isLength({ min: 1 })
      .withMessage('Please select a department.'),
    body('requisitionOwner')
      .notEmpty()
      .withMessage('Requisition owner is required.'),
    body('jobType')
      .isIn(['Full-time', 'Part-time', 'Hourly'])
      .withMessage('Please select a job type (Full-time, Part-time, Hourly).'),
    body('employmentCategory')
      .isIn(['Employee', 'Contract', 'Internship'])
      .withMessage('Please select employment category (Employee, Contract, Internship).'),
    body('location')
      .isIn(['USA', 'India'])
      .withMessage('Valid location is required.'),
    body('numberOfPositions')
      .toInt()
      .isInt({ min: 1, max: 999 })
      .withMessage('Number of positions must be at least 1.'),
    body('salaryMin')
      .optional({ checkFalsy: false })
      .toFloat()
      .isFloat({ min: 0 })
      .withMessage('Minimum salary must be a positive number.'),
    body('salaryMax')
      .optional({ checkFalsy: false })
      .toFloat()
      .isFloat({ min: 0 })
      .withMessage('Maximum salary must be a positive number.')
      .custom((value, { req }) => {
        if (value && req.body.salaryMin && parseFloat(value) < parseFloat(req.body.salaryMin)) {
          throw new Error('Maximum salary must be greater than or equal to minimum salary.');
        }
        return true;
      }),
    body('jobDescription')
      .trim()
      .isLength({ min: 50, max: 5000 })
      .withMessage('Job Description must be at least 50 characters.'),
    body('requiredSkills')
      .trim()
      .isLength({ min: 2, max: 2000 })
      .withMessage('Required skills must be between 2 and 2000 characters.'),
    body('experienceRequired')
      .toInt()
      .isInt({ min: 0, max: 99 })
      .withMessage('Experience required must be between 0 and 99 years.'),
    body('expectedJoiningDate')
      .optional()
      .isISO8601()
      .withMessage('Valid expected joining date is required.')
      .custom((value, { req }) => {
        if (value && req.body.requisitionDate) {
          const joiningDate = new Date(value);
          const reqDate = new Date(req.body.requisitionDate);
          if (joiningDate < reqDate) {
            throw new Error('Expected Joining Date cannot be before the requisition date.');
          }
        }
        return true;
      }),
    body('priority')
      .isIn(['High', 'Medium', 'Low'])
      .withMessage('Valid priority is required.'),
    body('comments')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Comments cannot exceed 1000 characters.'),
    body('projectClientName')
      .optional()
      .trim()
      .isLength({ max: 20 })
      .withMessage('Project/Client name cannot exceed 20 characters.'),
    body('recommendedInterviewPanel')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ min: 5, max: 30 })
      .withMessage('Recommended Interview Panel must be between 5 and 30 characters.'),
    handleValidationErrors
  ],

  update: [
    body('jobTitle')
      .optional()
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage('Job Title is required.')
      .matches(/^[a-zA-Z][a-zA-Z0-9\s]*$/)
      .withMessage('Job Title is required.'),
    body('requisitionDate')
      .optional()
      .isISO8601()
      .withMessage('Job Title is required.')
      .custom((value) => {
        if (value) {
          const reqDate = new Date(value);
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          if (reqDate > today) {
            throw new Error('Requisition Date cannot be in the future.');
          }
        }
        return true;
      }),
    body('requisitionStatus')
      .optional()
      .isIn(['Draft', 'Pending Approval', 'Approved', 'Rejected', 'On Hold', 'Cancelled'])
      .withMessage('Job Title is required.'),
    body('department')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('Please select a department.'),
    body('jobType')
      .optional()
      .isIn(['Full-time', 'Part-time', 'Hourly'])
      .withMessage('Please select a job type (Full-time, Part-time, Hourly).'),
    body('employmentCategory')
      .optional()
      .isIn(['Employee', 'Contract', 'Internship'])
      .withMessage('Please select employment category (Employee, Contract, Internship).'),
    body('location')
      .optional()
      .isIn(['USA', 'India'])
      .withMessage('Job Title is required.'),
    body('numberOfPositions')
      .optional({ checkFalsy: false })
      .toInt()
      .isInt({ min: 1, max: 999 })
      .withMessage('Number of positions must be at least 1.'),
    body('salaryMin')
      .optional({ checkFalsy: false })
      .toFloat()
      .isFloat({ min: 0 })
      .withMessage('Minimum salary must be a positive number.'),
    body('salaryMax')
      .optional({ checkFalsy: false })
      .toFloat()
      .isFloat({ min: 0 })
      .withMessage('Maximum salary must be a positive number.')
      .custom((value, { req }) => {
        if (value && req.body.salaryMin && parseFloat(value) < parseFloat(req.body.salaryMin)) {
          throw new Error('Maximum salary must be greater than or equal to minimum salary.');
        }
        return true;
      }),
    body('jobDescription')
      .optional()
      .trim()
      .isLength({ min: 50, max: 5000 })
      .withMessage('Job Description must be at least 50 characters.'),
    body('requiredSkills')
      .optional()
      .trim()
      .isLength({ min: 2, max: 2000 })
      .withMessage('Job Title is required.'),
    body('experienceRequired')
      .optional({ checkFalsy: false })
      .toInt()
      .isInt({ min: 0, max: 99 })
      .withMessage('Job Title is required.'),
    body('expectedJoiningDate')
      .optional()
      .isISO8601()
      .withMessage('Valid expected joining date is required.')
      .custom((value, { req }) => {
        if (value && req.body.requisitionDate) {
          const joiningDate = new Date(value);
          const reqDate = new Date(req.body.requisitionDate);
          if (joiningDate < reqDate) {
            throw new Error('Expected Joining Date cannot be before the requisition date.');
          }
        }
        return true;
      }),
    body('priority')
      .optional()
      .isIn(['High', 'Medium', 'Low'])
      .withMessage('Job Title is required.'),
    body('comments')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Comments cannot exceed 1000 characters.'),
    body('projectClientName')
      .optional()
      .trim()
      .isLength({ max: 20 })
      .withMessage('Project/Client name cannot exceed 20 characters.'),
    body('recommendedInterviewPanel')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ min: 5, max: 30 })
      .withMessage('Recommended Interview Panel must be between 5 and 30 characters.'),
    handleValidationErrors
  ]
};

const candidateValidation = {
  create: [
    body('firstName')
      .trim()
      .isLength({ min: 1 })
      .withMessage('First name is required'),
    body('lastName')
      .trim()
      .isLength({ min: 1 })
      .withMessage('Last name is required'),
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Valid phone number is required'),
    body('skills')
      .optional()
      .isArray()
      .withMessage('Skills must be an array'),
    body('source')
      .optional()
      .isIn(['website', 'referral', 'linkedin', 'job-board', 'recruiter', 'other'])
      .withMessage('Valid source is required'),
    handleValidationErrors
  ],

  update: [
    body('firstName')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('First name cannot be empty'),
    body('lastName')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('Last name cannot be empty'),
    body('email')
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Valid phone number is required'),
    handleValidationErrors
  ]
};

const applicationValidation = {
  create: [
    body('candidateId')
      .notEmpty()
      .withMessage('Candidate ID is required'),
    body('jobId')
      .notEmpty()
      .withMessage('Job ID is required'),
    body('status')
      .optional()
      .isIn(['applied', 'screening', 'interviewed', 'assessment', 'offer', 'hired', 'rejected', 'withdrawn'])
      .withMessage('Valid status is required'),
    body('source')
      .optional()
      .isIn(['direct', 'referral', 'job-board', 'social-media', 'career-fair', 'other'])
      .withMessage('Valid source is required'),
    handleValidationErrors
  ],

  updateStatus: [
    body('status')
      .isIn(['applied', 'screening', 'interviewed', 'assessment', 'offer', 'hired', 'rejected', 'withdrawn'])
      .withMessage('Valid status is required'),
    body('rejectionReason')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('Rejection reason cannot be empty if provided'),
    handleValidationErrors
  ]
};

const interviewValidation = {
  create: [
    body('applicationId')
      .notEmpty()
      .withMessage('Application ID is required'),
    body('interviewerId')
      .notEmpty()
      .withMessage('Interviewer ID is required'),
    body('type')
      .isIn(['phone', 'video', 'in-person', 'technical', 'panel'])
      .withMessage('Valid interview type is required'),
    body('scheduledDate')
      .notEmpty()
      .withMessage('Valid scheduled date is required'),
    body('duration')
      .optional()
      .isInt({ min: 15, max: 480 })
      .withMessage('Duration must be between 15 and 480 minutes'),
    body('location')
      .optional()
      .trim(),
    body('notes')
      .optional()
      .trim(),
    handleValidationErrors
  ],

  feedback: [
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('recommendation')
      .isIn(['hire', 'no-hire', 'maybe', 'strong-hire'])
      .withMessage('Valid recommendation is required'),
    body('comments')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('Comments cannot be empty if provided'),
    handleValidationErrors
  ]
};

const idValidation = [
  param('id')
    .notEmpty()
    .withMessage('ID parameter is required'),
  handleValidationErrors
];

const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

const fileUploadValidation = {
  attachments: [
    body('attachments')
      .optional()
      .isArray()
      .withMessage('Attachments must be an array')
      .custom((attachments) => {
        if (attachments && attachments.length > 0) {
          // Check total size limit (25MB = 26214400 bytes)
          const totalSize = attachments.reduce((sum, file) => sum + (file.size || 0), 0)
          if (totalSize > 26214400) {
            throw new Error('Total attachment size cannot exceed 25 MB')
          }

          // Check maximum number of files (reasonable limit)
          if (attachments.length > 10) {
            throw new Error('Maximum 10 attachments allowed')
          }
        }
        return true
      }),
    body('attachments.*.filename')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('Filename is required'),
    body('attachments.*.type')
      .optional()
      .isIn([
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword',
        'text/plain',
        'image/jpeg',
        'image/png'
      ])
      .withMessage('Only PDF, DOC, DOCX, TXT, JPG, or PNG files are allowed.'),
    body('attachments.*.size')
      .optional()
      .isInt({ min: 1, max: 5242880 })
      .withMessage('File size must be between 1 byte and 5 MB per document.'),
    handleValidationErrors
  ]
};

module.exports = {
  userValidation,
  jobValidation,
  candidateValidation,
  applicationValidation,
  interviewValidation,
  fileUploadValidation,
  idValidation,
  paginationValidation,
  handleValidationErrors
};