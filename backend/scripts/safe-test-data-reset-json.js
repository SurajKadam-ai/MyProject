const fs = require('fs');
const path = require('path');

async function safeTestDataReset() {
  try {
    console.log('🔗 Loading database...');

    // Read the current database
    const dbPath = path.join(__dirname, '../database/db.json');
    const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

    console.log('🧹 Clearing existing test data...');

    // Delete test data in reverse dependency order
    dbData.interviews = dbData.interviews?.filter(i => !i.applicationId?.startsWith('test-')) || [];
    dbData.applications = dbData.applications?.filter(a => !a.id?.startsWith('test-')) || [];
    dbData.jobRequisitions = dbData.jobRequisitions?.filter(j => !j.id?.startsWith('test-')) || [];
    dbData.candidates = dbData.candidates?.filter(c => !c.id?.startsWith('test-')) || [];

    console.log('✅ Test data cleared successfully');

    // Create test job requisitions first
    console.log('📋 Creating test job requisitions...');

    const jobRequisitions = [
      {
        id: 'test-job-001',
        jobTitle: 'Senior Frontend Developer',
        requisitionDate: '2025-01-10',
        requisitionStatus: 'Approved',
        department: 'Engineering',
        requisitionOwner: '17589816942354q6jhbtjb',
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'San Francisco, CA',
        numberOfPositions: 2,
        salaryMin: 120000,
        salaryMax: 160000,
        jobDescription: 'We are looking for a Senior Frontend Developer to join our team and lead our web development initiatives using React and TypeScript.',
        requiredSkills: 'React, TypeScript, JavaScript, CSS, HTML, GraphQL, AWS',
        experienceRequired: 5,
        expectedJoiningDate: '2025-02-15',
        priority: 'High',
        comments: 'Urgent requirement for Q1 project',
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-job-002',
        jobTitle: 'Backend Developer',
        requisitionDate: '2025-01-12',
        requisitionStatus: 'Approved',
        department: 'Engineering',
        requisitionOwner: '17589816942354q6jhbtjb',
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'Austin, TX',
        numberOfPositions: 1,
        salaryMin: 100000,
        salaryMax: 130000,
        jobDescription: 'Seeking a Backend Developer with Node.js expertise to build scalable server-side applications.',
        requiredSkills: 'Node.js, Express, MongoDB, REST APIs, Python, Django',
        experienceRequired: 3,
        expectedJoiningDate: '2025-03-01',
        priority: 'Medium',
        comments: 'Growth team expansion',
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    dbData.jobRequisitions = [...dbData.jobRequisitions, ...jobRequisitions];
    console.log('✅ Job requisitions created successfully');

    // Create test candidates
    console.log('👥 Creating test candidates...');

    const candidates = [
      {
        id: 'test-candidate-001',
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith.test@email.com',
        phone: '+1-555-0101',
        address: {
          street: '123 Tech Street',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94105',
          country: 'USA'
        },
        resumeUrl: null,
        portfolioUrl: 'https://johnsmith.dev',
        linkedinUrl: 'https://linkedin.com/in/johnsmith',
        skills: ['React', 'TypeScript', 'Node.js', 'GraphQL', 'AWS', 'JavaScript'],
        experience: '5+ years',
        education: [
          {
            degree: 'BS Computer Science',
            institution: 'Stanford University',
            graduationYear: 2019
          }
        ],
        workExperience: [
          {
            company: 'TechCorp',
            position: 'Senior Frontend Developer',
            startDate: '2022-01-01',
            endDate: null,
            description: 'Lead frontend development using React and TypeScript'
          }
        ],
        status: 'active',
        source: 'career-page',
        notes: [],
        tags: ['frontend', 'senior', 'react'],
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-candidate-002',
        firstName: 'Emily',
        lastName: 'Johnson',
        email: 'emily.johnson.test@email.com',
        phone: '+1-555-0102',
        address: {
          street: '456 Innovation Ave',
          city: 'Austin',
          state: 'TX',
          zipCode: '78701',
          country: 'USA'
        },
        resumeUrl: null,
        portfolioUrl: 'https://emilyjohnson.dev',
        linkedinUrl: 'https://linkedin.com/in/emilyjohnson',
        skills: ['Node.js', 'Express', 'MongoDB', 'REST APIs', 'GraphQL', 'Docker'],
        experience: '3+ years',
        education: [
          {
            degree: 'MS Software Engineering',
            institution: 'UT Austin',
            graduationYear: 2022
          }
        ],
        workExperience: [
          {
            company: 'StartupXYZ',
            position: 'Backend Developer',
            startDate: '2022-06-01',
            endDate: null,
            description: 'Backend development with Node.js and Express'
          }
        ],
        status: 'active',
        source: 'referral',
        notes: [],
        tags: ['backend', 'nodejs', 'express'],
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    dbData.candidates = [...dbData.candidates, ...candidates];
    console.log('✅ Test candidates created successfully');

    // Create test applications
    console.log('📄 Creating test applications...');

    const applications = [
      {
        id: 'test-app-001',
        candidateId: 'test-candidate-001',
        jobRequisitionId: 'test-job-001',
        status: 'applied',
        stage: 'application',
        appliedDate: '2025-01-14T18:30:00Z',
        source: 'direct',
        coverLetter: 'I am excited to apply for the Senior Frontend Developer position. My 5+ years of experience with React and TypeScript make me a perfect fit for this role.',
        notes: 'Strong candidate with excellent technical background',
        rating: null,
        documents: [],
        createdAt: '2025-01-14T18:30:00Z',
        updatedAt: '2025-01-14T18:30:00Z'
      },
      {
        id: 'test-app-002',
        candidateId: 'test-candidate-002',
        jobRequisitionId: 'test-job-002',
        status: 'screening',
        stage: 'phone-screen',
        appliedDate: '2025-01-15T10:00:00Z',
        source: 'referral',
        coverLetter: 'I was referred by a colleague for the Backend Developer position. My Node.js and Express experience aligns perfectly with your requirements.',
        notes: 'Candidate referred by senior team member',
        rating: 4,
        documents: [],
        createdAt: '2025-01-15T10:00:00Z',
        updatedAt: '2025-01-17T14:00:00Z'
      }
    ];

    dbData.applications = [...dbData.applications, ...applications];
    console.log('✅ Test applications created successfully');

    // Save to file
    console.log('💾 Saving to database...');
    fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2));

    console.log('🎉 All test data created successfully!');
    console.log('Visit http://localhost:3000/applications to view the data');

  } catch (error) {
    console.error('❌ Error during safe test data reset:', error.message);
    console.error(error);
  }
}

safeTestDataReset();