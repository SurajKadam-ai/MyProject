const { body, validationResult } = require('express-validator');
const Candidate = require('../models/Candidate');

// Helper function to validate age from date of birth
const validateAge = (dateOfBirth) => {
  if (!dateOfBirth) return true; // Optional field

  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age >= 18;
};

const createCandidateValidation = [
  // Basic Information - Mandatory Fields
  body('firstName')
    .notEmpty()
    .withMessage('First Name is required.')
    .isLength({ min: 2, max: 50 })
    .withMessage('First Name must be between 2 and 50 characters.')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First Name can only contain letters and spaces.'),

  body('lastName')
    .notEmpty()
    .withMessage('Last Name is required.')
    .isLength({ min: 1, max: 50 })
    .withMessage('Last Name must be between 1 and 50 characters.')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last Name can only contain letters and spaces.'),

  body('email')
    .notEmpty()
    .withMessage('Email address is required.')
    .isLength({ min: 5, max: 100 })
    .withMessage('Email must be between 5 and 100 characters.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail()
    .custom(async (email) => {
      const existing = await Candidate.findByEmail(email);
      if (existing) {
        throw new Error('This email is already registered in the system.');
      }
      return true;
    }),

  body('phone')
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(/^[+]?[\d\s()-]{10,15}$/)
    .withMessage('Phone number must be 10–15 digits, with optional + code.'),

  // Optional Personal Information
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format for Date of Birth.')
    .isBefore()
    .withMessage('Date of Birth must be a past date.')
    .custom((value) => {
      if (!validateAge(value)) {
        throw new Error('Candidate must be at least 18 years old.');
      }
      return true;
    }),

  body('gender')
    .optional()
    .isIn(['Male', 'Female', 'Non-Binary', 'Prefer Not to Say'])
    .withMessage('Invalid gender selection.'),

  body('nationality')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Nationality cannot exceed 100 characters.'),

  // Location Information
  body('currentLocation')
    .notEmpty()
    .withMessage('Current Location is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Current Location must be between 2 and 100 characters.'),

  body('preferredLocation')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Preferred Location must be between 2 and 100 characters.'),

  // Professional Information
  body('totalExperience')
    .notEmpty()
    .withMessage('Total Experience is required.')
    .isInt({ min: 0, max: 99 })
    .withMessage('Total Experience must be between 0 and 99 years.'),

  body('highestQualification')
    .optional()
    .isIn(['High School', 'Associate Degree', 'Bachelor\'s Degree', 'Master\'s Degree', 'PhD', 'Professional Certification', 'Other'])
    .withMessage('Invalid highest qualification selection.'),

  // Skills - Mandatory
  body('primarySkills')
    .notEmpty()
    .withMessage('Primary Skills are required.')
    .isLength({ min: 2, max: 2000 })
    .withMessage('Primary Skills must be between 2 and 2000 characters.'),

  body('otherSkills')
    .notEmpty()
    .withMessage('Other Skills are required.')
    .isLength({ min: 2, max: 2000 })
    .withMessage('Other Skills must be between 2 and 2000 characters.'),

  // Job Preferences
  body('preferredJobType')
    .optional()
    .isIn(['Full-time', 'Part-time', 'Hourly', 'Contract', 'Internship'])
    .withMessage('Invalid preferred job type.'),

  body('expectedSalary')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Expected Salary must be a positive number.')
    .isLength({ max: 12 })
    .withMessage('Expected Salary cannot exceed 12 digits.'),

  body('currentSalary')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Current Salary must be a positive number.')
    .isLength({ max: 12 })
    .withMessage('Current Salary cannot exceed 12 digits.'),

  body('noticePeriod')
    .optional()
    .isIn(['Immediate', '15 Days', '30 Days', '45 Days', '60 Days', '90 Days', 'Others'])
    .withMessage('Invalid notice period selection.'),

  // Application Details - Mandatory
  body('source')
    .notEmpty()
    .withMessage('Source of Application is required.')
    .isIn(['Referral', 'Career Site', 'Job Board', 'Social Media', 'Campus', 'Agency', 'Other'])
    .withMessage('Invalid application source.'),

  body('status')
    .optional()
    .isIn(['New', 'In Progress', 'Interview Scheduled', 'On Hold', 'Offered', 'Rejected', 'Hired'])
    .withMessage('Invalid candidate status.'),

  // Additional Information
  body('recruiterNotes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Recruiter Notes cannot exceed 1000 characters.')
];

const updateCandidateValidation = [
  // Email uniqueness check for updates
  body('email')
    .optional()
    .isLength({ min: 5, max: 100 })
    .withMessage('Email must be between 5 and 100 characters.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail()
    .custom(async (email, { req }) => {
      if (email) {
        const existing = await Candidate.findByEmail(email);
        if (existing && existing.id !== req.params.id) {
          throw new Error('This email is already registered in the system.');
        }
      }
      return true;
    }),

  // Apply same validation rules as create but make most fields optional for updates
  body('firstName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('First Name must be between 2 and 50 characters.')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First Name can only contain letters and spaces.'),

  body('lastName')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last Name must be between 1 and 50 characters.')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last Name can only contain letters and spaces.'),

  body('phone')
    .optional()
    .matches(/^[+]?[\d\s()-]{10,15}$/)
    .withMessage('Phone number must be 10–15 digits, with optional + code.'),

  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format for Date of Birth.')
    .isBefore()
    .withMessage('Date of Birth must be a past date.')
    .custom((value) => {
      if (value && !validateAge(value)) {
        throw new Error('Candidate must be at least 18 years old.');
      }
      return true;
    }),

  body('gender')
    .optional()
    .isIn(['Male', 'Female', 'Non-Binary', 'Prefer Not to Say'])
    .withMessage('Invalid gender selection.'),

  body('nationality')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Nationality cannot exceed 100 characters.'),

  body('currentLocation')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Current Location must be between 2 and 100 characters.'),

  body('preferredLocation')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Preferred Location must be between 2 and 100 characters.'),

  body('totalExperience')
    .optional()
    .isInt({ min: 0, max: 99 })
    .withMessage('Total Experience must be between 0 and 99 years.'),

  body('highestQualification')
    .optional()
    .isIn(['High School', 'Associate Degree', 'Bachelor\'s Degree', 'Master\'s Degree', 'PhD', 'Professional Certification', 'Other'])
    .withMessage('Invalid highest qualification selection.'),

  body('primarySkills')
    .optional()
    .isLength({ min: 2, max: 2000 })
    .withMessage('Primary Skills must be between 2 and 2000 characters.'),

  body('otherSkills')
    .optional()
    .isLength({ min: 2, max: 2000 })
    .withMessage('Other Skills must be between 2 and 2000 characters.'),

  body('preferredJobType')
    .optional()
    .isIn(['Full-time', 'Part-time', 'Hourly', 'Contract', 'Internship'])
    .withMessage('Invalid preferred job type.'),

  body('expectedSalary')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Expected Salary must be a positive number.')
    .isLength({ max: 12 })
    .withMessage('Expected Salary cannot exceed 12 digits.'),

  body('currentSalary')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Current Salary must be a positive number.')
    .isLength({ max: 12 })
    .withMessage('Current Salary cannot exceed 12 digits.'),

  body('noticePeriod')
    .optional()
    .isIn(['Immediate', '15 Days', '30 Days', '45 Days', '60 Days', '90 Days', 'Others'])
    .withMessage('Invalid notice period selection.'),

  body('source')
    .optional()
    .isIn(['Referral', 'Career Site', 'Job Board', 'Social Media', 'Campus', 'Agency', 'Other'])
    .withMessage('Invalid application source.'),

  body('status')
    .optional()
    .isIn(['New', 'In Progress', 'Interview Scheduled', 'On Hold', 'Offered', 'Rejected', 'Hired'])
    .withMessage('Invalid candidate status.'),

  body('recruiterNotes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Recruiter Notes cannot exceed 1000 characters.')
];

// File validation middleware for resume and documents
const fileValidation = (req, res, next) => {
  // Check if resume is uploaded (mandatory)
  if (!req.files || !req.files.resume || req.files.resume.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please upload a resume in PDF, DOC, or DOCX format.'
    });
  }

  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ];
  const maxFileSize = 5 * 1024 * 1024; // 5MB per file
  const maxTotalSize = 25 * 1024 * 1024; // 25MB total

  let totalSize = 0;
  const errors = [];

  // Validate all uploaded files
  const allFiles = [
    ...(req.files.resume || []),
    ...(req.files.documents || [])
  ];

  for (const file of allFiles) {
    if (!allowedTypes.includes(file.mimetype)) {
      errors.push(`File ${file.originalname}: Only PDF, DOC, or DOCX formats are allowed.`);
      continue;
    }

    if (file.size > maxFileSize) {
      errors.push(`File ${file.originalname}: File size cannot exceed 5 MB per document.`);
      continue;
    }

    totalSize += file.size;
  }

  if (totalSize > maxTotalSize) {
    errors.push('Total file size cannot exceed 25 MB.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'File validation failed',
      errors: errors
    });
  }

  next();
};

// Result validation middleware
const validateResult = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorMessages
    });
  }

  next();
};

module.exports = {
  createCandidateValidation,
  updateCandidateValidation,
  fileValidation,
  validateResult
};