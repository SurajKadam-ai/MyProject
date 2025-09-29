const mysql = require('mysql2/promise');

async function safeTestDataReset() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'ats_db'
  });

  try {
    console.log('🔗 Connected to MySQL database');

    // Disable foreign key checks
    await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

    console.log('🧹 Clearing existing test data in proper order...');

    // Delete in reverse dependency order
    await connection.execute('DELETE FROM interviews WHERE applicationId LIKE "test-%"');
    await connection.execute('DELETE FROM applications WHERE id LIKE "test-%"');
    await connection.execute('DELETE FROM jobRequisitions WHERE id LIKE "test-%"');
    await connection.execute('DELETE FROM candidates WHERE id LIKE "test-%"');

    // Re-enable foreign key checks
    await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

    console.log('✅ Test data cleared successfully');

    // Now create test job requisitions first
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
        location: 'USA',
        numberOfPositions: 2,
        salaryMin: 120000.00,
        salaryMax: 160000.00,
        jobDescription: 'We are looking for a Senior Frontend Developer to join our team...',
        requiredSkills: 'React, TypeScript, JavaScript, CSS, HTML',
        experienceRequired: 5,
        expectedJoiningDate: '2025-02-15',
        priority: 'High',
        comments: 'Urgent requirement for Q1 project',
        projectClientName: 'TechCorp',
        recommendedInterviewPanel: 'Tech Panel A',
        recruiterAssigned: '17589816942354q6jhbtjb',
        attachments: null,
        candidatesMapped: 0,
        createdBy: '17589816942354q6jhbtjb'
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
        location: 'USA',
        numberOfPositions: 1,
        salaryMin: 100000.00,
        salaryMax: 130000.00,
        jobDescription: 'Seeking a Backend Developer with Node.js expertise...',
        requiredSkills: 'Node.js, Express, MongoDB, REST APIs',
        experienceRequired: 3,
        expectedJoiningDate: '2025-03-01',
        priority: 'Medium',
        comments: 'Growth team expansion',
        projectClientName: 'StartupInc',
        recommendedInterviewPanel: 'Backend Panel',
        recruiterAssigned: '17589816942354q6jhbtjb',
        attachments: null,
        candidatesMapped: 0,
        createdBy: '17589816942354q6jhbtjb'
      }
    ];

    for (const jobReq of jobRequisitions) {
      const fields = Object.keys(jobReq);
      const placeholders = fields.map(() => '?').join(', ');
      const values = fields.map(field => jobReq[field]);

      await connection.execute(
        `INSERT INTO jobRequisitions (${fields.join(', ')}) VALUES (${placeholders})`,
        values
      );
    }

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
        location: 'San Francisco, CA, USA',
        resumeUrl: 'https://storage.example.com/resumes/john-smith.pdf',
        linkedinUrl: 'https://linkedin.com/in/johnsmith',
        portfolioUrl: 'https://johnsmith.dev',
        skills: JSON.stringify(['React', 'TypeScript', 'Node.js', 'GraphQL', 'AWS', 'JavaScript']),
        experience: 5,
        education: JSON.stringify([{
          degree: 'BS Computer Science',
          institution: 'Stanford University',
          graduationYear: 2019
        }]),
        expectedSalary: 150000.00,
        noticePeriod: '2 weeks',
        source: 'career-page',
        notes: 'Strong technical background with React and TypeScript',
        status: 'new'
      },
      {
        id: 'test-candidate-002',
        firstName: 'Emily',
        lastName: 'Johnson',
        email: 'emily.johnson.test@email.com',
        phone: '+1-555-0102',
        location: 'Austin, TX, USA',
        resumeUrl: 'https://storage.example.com/resumes/emily-johnson.pdf',
        linkedinUrl: 'https://linkedin.com/in/emilyjohnson',
        portfolioUrl: 'https://emilyjohnson.dev',
        skills: JSON.stringify(['Node.js', 'Express', 'MongoDB', 'REST APIs', 'GraphQL', 'Docker']),
        experience: 3,
        education: JSON.stringify([{
          degree: 'MS Software Engineering',
          institution: 'UT Austin',
          graduationYear: 2022
        }]),
        expectedSalary: 110000.00,
        noticePeriod: '3 weeks',
        source: 'referral',
        notes: 'Strong backend development skills with excellent communication',
        status: 'new'
      }
    ];

    for (const candidate of candidates) {
      const fields = Object.keys(candidate);
      const placeholders = fields.map(() => '?').join(', ');
      const values = fields.map(field => candidate[field]);

      await connection.execute(
        `INSERT INTO candidates (${fields.join(', ')}) VALUES (${placeholders})`,
        values
      );
    }

    console.log('✅ Test candidates created successfully');

    // Create test applications
    console.log('📄 Creating test applications...');

    const applications = [
      {
        id: 'test-app-001',
        candidateId: 'test-candidate-001',
        jobRequisitionId: 'test-job-001',
        status: 'applied',
        appliedDate: '2025-01-14 18:30:00',
        source: 'direct',
        coverLetter: 'I am excited to apply for the Senior Frontend Developer position. My 5+ years of experience with React and TypeScript make me a perfect fit for this role.',
        resumeUrl: 'https://storage.example.com/resumes/john-smith.pdf',
        notes: 'Strong candidate with excellent technical background',
        score: null,
        feedback: JSON.stringify({}),
        currentStage: 'application',
        nextStage: 'phone-screen',
        rejectionReason: null
      },
      {
        id: 'test-app-002',
        candidateId: 'test-candidate-002',
        jobRequisitionId: 'test-job-002',
        status: 'screening',
        appliedDate: '2025-01-15 10:00:00',
        source: 'referral',
        coverLetter: 'I was referred by a colleague for the Backend Developer position. My Node.js and Express experience aligns perfectly with your requirements.',
        resumeUrl: 'https://storage.example.com/resumes/emily-johnson.pdf',
        notes: 'Candidate referred by senior team member',
        score: 4.2,
        feedback: JSON.stringify({
          technical: 'Strong backend skills',
          communication: 'Excellent'
        }),
        currentStage: 'phone-screen',
        nextStage: 'technical-interview',
        rejectionReason: null
      }
    ];

    for (const application of applications) {
      const fields = Object.keys(application);
      const placeholders = fields.map(() => '?').join(', ');
      const values = fields.map(field => application[field]);

      await connection.execute(
        `INSERT INTO applications (${fields.join(', ')}) VALUES (${placeholders})`,
        values
      );
    }

    console.log('✅ Test applications created successfully');
    console.log('🎉 All test data created successfully!');

  } catch (error) {
    console.error('❌ Error during safe test data reset:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

safeTestDataReset();