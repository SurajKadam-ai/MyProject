const { body, validationResult } = require('express-validator');

const createJobRequisitionValidation = [
  body('jobTitle')
    .notEmpty()
    .withMessage('Job Title is required.')
    .isLength({ min: 5, max: 100 })
    .withMessage('Job Title must be between 5 and 100 characters.')
    .matches(/^[a-zA-Z]/)
    .withMessage('Job Title must start with a letter.')
    .matches(/^[a-zA-Z0-9\s]+$/)
    .withMessage('Job Title can only contain letters, numbers, and spaces.'),

  body('requisitionDate')
    .notEmpty()
    .withMessage('Requisition Date is required.')
    .isISO8601()
    .withMessage('Invalid date format.')
    .custom((value) => {
      const today = new Date();
      const reqDate = new Date(value);
      if (reqDate > today) {
        throw new Error('Requisition Date cannot be in the future.');
      }
      return true;
    }),

  body('department')
    .notEmpty()
    .withMessage('Please select a department.'),

  body('requisitionOwner')
    .notEmpty()
    .withMessage('Please select a requisition owner.'),

  body('jobType')
    .notEmpty()
    .withMessage('Please select a job type (Full-time, Part-time, Hourly).')
    .isIn(['Full-time', 'Part-time', 'Hourly'])
    .withMessage('Invalid job type.'),

  body('employmentCategory')
    .notEmpty()
    .withMessage('Please select employment category (Employee, Contract, Internship).')
    .isIn(['Employee', 'Contract', 'Internship'])
    .withMessage('Invalid employment category.'),

  body('location')
    .notEmpty()
    .withMessage('Please select a location.')
    .isIn(['USA', 'India'])
    .withMessage('Invalid location.'),

  body('numberOfPositions')
    .exists()
    .withMessage('Number of positions is required.')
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
    .notEmpty()
    .withMessage('Job Description is required.')
    .isLength({ min: 50, max: 5000 })
    .withMessage('Job Description must be at least 50 characters.'),

  body('requiredSkills')
    .notEmpty()
    .withMessage('Required Skills is required.')
    .isLength({ min: 2, max: 2000 })
    .withMessage('Required Skills must be between 2 and 2000 characters.'),

  body('experienceRequired')
    .exists()
    .withMessage('Experience Required is required.')
    .toInt()
    .isInt({ min: 0, max: 99 })
    .withMessage('Experience Required must be between 0 and 99 years.'),

  body('expectedJoiningDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid expected joining date format.')
    .custom((value, { req }) => {
      if (value && req.body.requisitionDate) {
        const reqDate = new Date(req.body.requisitionDate);
        const joinDate = new Date(value);
        if (joinDate < reqDate) {
          throw new Error('Expected Joining Date cannot be before the requisition date.');
        }
      }
      return true;
    }),

  body('priority')
    .notEmpty()
    .withMessage('Priority is required.')
    .isIn(['High', 'Medium', 'Low'])
    .withMessage('Invalid priority.'),

  body('comments')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Comments cannot exceed 1000 characters.'),

  body('projectClientName')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Project/Client Name cannot exceed 20 characters.'),

  body('recommendedInterviewPanel')
    .optional({ checkFalsy: true })
    .isLength({ min: 5, max: 30 })
    .withMessage('Recommended Interview Panel must be between 5 and 30 characters.')
];

const updateJobRequisitionValidation = [
  body('jobTitle')
    .optional()
    .isLength({ min: 5, max: 100 })
    .withMessage('Job Title must be between 5 and 100 characters.')
    .matches(/^[a-zA-Z]/)
    .withMessage('Job Title must start with a letter.')
    .matches(/^[a-zA-Z0-9\s]+$/)
    .withMessage('Job Title can only contain letters, numbers, and spaces.'),

  body('requisitionDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format.')
    .custom((value) => {
      if (value) {
        const today = new Date();
        const reqDate = new Date(value);
        if (reqDate > today) {
          throw new Error('Requisition Date cannot be in the future.');
        }
      }
      return true;
    }),

  body('department')
    .optional()
    .notEmpty()
    .withMessage('Please select a department.'),

  body('requisitionOwner')
    .optional()
    .notEmpty()
    .withMessage('Please select a requisition owner.'),

  body('jobType')
    .optional()
    .isIn(['Full-time', 'Part-time', 'Hourly'])
    .withMessage('Invalid job type.'),

  body('employmentCategory')
    .optional()
    .isIn(['Employee', 'Contract', 'Internship'])
    .withMessage('Invalid employment category.'),

  body('location')
    .optional()
    .isIn(['USA', 'India'])
    .withMessage('Invalid location.'),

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
    .isLength({ min: 50, max: 5000 })
    .withMessage('Job Description must be at least 50 characters.'),

  body('requiredSkills')
    .optional()
    .isLength({ min: 2, max: 2000 })
    .withMessage('Required Skills must be between 2 and 2000 characters.'),

  body('experienceRequired')
    .optional({ checkFalsy: false })
    .toInt()
    .isInt({ min: 0, max: 99 })
    .withMessage('Experience Required must be between 0 and 99 years.'),

  body('expectedJoiningDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid expected joining date format.')
    .custom((value, { req }) => {
      if (value && req.body.requisitionDate) {
        const reqDate = new Date(req.body.requisitionDate);
        const joinDate = new Date(value);
        if (joinDate < reqDate) {
          throw new Error('Expected Joining Date cannot be before the requisition date.');
        }
      }
      return true;
    }),

  body('priority')
    .optional()
    .isIn(['High', 'Medium', 'Low'])
    .withMessage('Invalid priority.'),

  body('comments')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Comments cannot exceed 1000 characters.'),

  body('projectClientName')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Project/Client Name cannot exceed 20 characters.'),

  body('recommendedInterviewPanel')
    .optional({ checkFalsy: true })
    .isLength({ min: 5, max: 30 })
    .withMessage('Recommended Interview Panel must be between 5 and 30 characters.'),

  body('requisitionStatus')
    .optional()
    .isIn(['Draft', 'Pending Approval', 'Approved', 'Rejected', 'On Hold', 'Cancelled'])
    .withMessage('Invalid requisition status.')
];

const statusUpdateValidation = [
  body('requisitionStatus')
    .notEmpty()
    .withMessage('Requisition Status is required.')
    .isIn(['Draft', 'Pending Approval', 'Approved', 'Rejected', 'On Hold', 'Cancelled'])
    .withMessage('Invalid requisition status.')
];

const fileValidation = (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next();
  }

  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
  const maxFileSize = 5 * 1024 * 1024; // 5MB
  const maxTotalSize = 25 * 1024 * 1024; // 25MB

  let totalSize = 0;
  const errors = [];

  for (const file of req.files) {
    if (!allowedTypes.includes(file.mimetype)) {
      errors.push('Only PDF, DOCX, or TXT files are allowed.');
      break;
    }

    if (file.size > maxFileSize) {
      errors.push('File size cannot exceed 5 MB per document.');
      break;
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
  createJobRequisitionValidation,
  updateJobRequisitionValidation,
  statusUpdateValidation,
  fileValidation,
  validateResult
};