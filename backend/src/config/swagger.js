const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ATS API Documentation',
      version: '1.0.0',
      description: 'Comprehensive API documentation for the Applicant Tracking System',
      contact: {
        name: 'ATS Development Team',
        email: 'dev@ats.com'
      },
      license: {
        name: 'ISC',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000/api/v1',
        description: 'Development server',
      },
      {
        url: 'https://api.ats.com/v1',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token'
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Operation successful'
            },
            data: {
              type: 'object'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization'
      },
      {
        name: 'Jobs',
        description: 'Job requisition management'
      },
      {
        name: 'Candidates',
        description: 'Candidate profile management'
      },
      {
        name: 'Applications',
        description: 'Application workflow management'
      },
      {
        name: 'Interviews',
        description: 'Interview scheduling and feedback'
      },
      {
        name: 'Reports',
        description: 'Analytics and reporting'
      },
      {
        name: 'Admin',
        description: 'System administration'
      },
      {
        name: 'Audit',
        description: 'Audit trail and compliance'
      }
    ]
  },
  apis: [
    './src/routes/*.js',
    './src/models/*.js'
  ],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;