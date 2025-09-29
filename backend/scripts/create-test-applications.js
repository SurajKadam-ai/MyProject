const db = require('../src/config/database');

async function createTestApplications() {
  try {
    console.log('Creating test applications...');

    // First, let's create a simple job record
    const testJob = {
      id: 'test-job-001',
      jobTitle: 'Senior Frontend Developer',
      requisitionDate: '2025-09-27',
      requisitionStatus: 'Approved',
      department: 'Engineering',
      requisitionOwner: '17589816942354q6jhbtjb',
      jobType: 'Full-time',
      employmentCategory: 'Employee',
      location: 'USA',
      numberOfPositions: 2,
      jobDescription: 'We are looking for a senior frontend developer with strong React and TypeScript skills to join our dynamic team.',
      requiredSkills: 'React, TypeScript, JavaScript, HTML, CSS, Node.js',
      experienceRequired: 5,
      priority: 'High',
      salaryMin: 130000,
      salaryMax: 180000,
      createdBy: '17589816942354q6jhbtjb',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Check if job already exists first
    const existingJob = await db.findById('jobRequisitions', 'test-job-001');
    if (!existingJob) {
      await db.create('jobRequisitions', testJob);
      console.log('✅ Test job created');
    } else {
      console.log('✅ Test job already exists');
    }

    // Create test applications
    const applications = [
      {
        candidateId: '1758981695159fjl2ta8sy', // John Smith
        jobRequisitionId: 'test-job-001',
        status: 'applied',
        appliedDate: new Date().toISOString().split('T')[0], // Date format
        source: 'direct',
        coverLetter: 'I am excited to apply for this position and believe my experience with React and TypeScript makes me a perfect fit.',
        currentStage: 'application',
        notes: null
      },
      {
        candidateId: '1758981695166ejk8rwhme', // Emily Rodriguez
        jobRequisitionId: 'test-job-001',
        status: 'screening',
        appliedDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Yesterday
        source: 'referral',
        coverLetter: 'With my background in UX and frontend development, I would love to contribute to your team.',
        currentStage: 'phone-screen',
        notes: 'Great portfolio, scheduling phone screen.'
      }
    ];

    for (let i = 0; i < applications.length; i++) {
      const application = await db.create('applications', applications[i]);
      console.log(`✅ Application ${i + 1} created: ${application.id}`);
    }

    console.log('🎉 Test applications created successfully!');
    console.log('You can now view them at http://localhost:3000/applications');

  } catch (error) {
    console.error('❌ Error creating test applications:', error);
  }
}

createTestApplications();