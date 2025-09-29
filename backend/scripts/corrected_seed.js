require('dotenv').config();
const db = require('../src/config/database');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  console.log('🌱 Seeding database...');

  try {
    // Create admin user
    const adminId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const hashedPassword1 = await bcrypt.hash('Password123', 12);

    const adminUser = await db.create('users', {
      id: adminId,
      email: 'admin@ats.com',
      password: hashedPassword1,
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      department: 'IT',
      isActive: true
    });
    console.log('✅ Created admin user:', adminUser.email);

    // Create HR Manager
    const hrId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const hashedPassword2 = await bcrypt.hash('Password123', 12);

    const hrManager = await db.create('users', {
      id: hrId,
      email: 'hr@ats.com',
      password: hashedPassword2,
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: 'hr_manager',
      department: 'Human Resources',
      isActive: true
    });
    console.log('✅ Created HR manager:', hrManager.email);

    // Create Recruiter
    const recruiterId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const hashedPassword3 = await bcrypt.hash('Password123', 12);

    const recruiter = await db.create('users', {
      id: recruiterId,
      email: 'recruiter@ats.com',
      password: hashedPassword3,
      firstName: 'Mike',
      lastName: 'Davis',
      role: 'recruiter',
      department: 'Human Resources',
      isActive: true
    });
    console.log('✅ Created recruiter:', recruiter.email);

    // Create Interviewer
    const interviewerId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const hashedPassword4 = await bcrypt.hash('Password123', 12);

    const interviewer = await db.create('users', {
      id: interviewerId,
      email: 'interviewer@ats.com',
      password: hashedPassword4,
      firstName: 'Alex',
      lastName: 'Chen',
      role: 'interviewer',
      department: 'Engineering',
      isActive: true
    });
    console.log('✅ Created interviewer:', interviewer.email);

    // Create sample job requisitions
    const job1 = await db.create('jobRequisitions', {
      jobTitle: 'Senior Software Engineer',
      requisitionDate: new Date().toISOString().split('T')[0],
      requisitionStatus: 'Approved',
      department: 'Engineering',
      requisitionOwner: hrManager.id,
      jobType: 'Full-time',
      employmentCategory: 'Employee',
      location: 'USA',
      numberOfPositions: 2,
      salaryMin: 120000.00,
      salaryMax: 180000.00,
      jobDescription: 'We are looking for a Senior Software Engineer to join our growing engineering team. You will be responsible for developing scalable web applications and mentoring junior developers.',
      requiredSkills: 'JavaScript, React, Node.js, PostgreSQL, AWS, Docker',
      experienceRequired: 5,
      expectedJoiningDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: 'High',
      comments: 'Urgent hiring for Q1 projects',
      projectClientName: 'Project Alpha',
      recommendedInterviewPanel: 'Tech Lead + Senior Dev',
      recruiterAssigned: recruiter.id,
      attachments: null,
      candidatesMapped: 0,
      createdBy: hrManager.id
    });
    console.log('✅ Created job:', job1.jobTitle);

    const job2 = await db.create('jobRequisitions', {
      jobTitle: 'Frontend Developer',
      requisitionDate: new Date().toISOString().split('T')[0],
      requisitionStatus: 'Approved',
      department: 'Engineering',
      requisitionOwner: hrManager.id,
      jobType: 'Full-time',
      employmentCategory: 'Employee',
      location: 'India',
      numberOfPositions: 1,
      salaryMin: 80000.00,
      salaryMax: 120000.00,
      jobDescription: 'Join our frontend team to build amazing user experiences. You will work on modern React applications and collaborate closely with our design team.',
      requiredSkills: 'React, TypeScript, CSS, HTML, Figma, Git',
      experienceRequired: 3,
      expectedJoiningDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: 'Medium',
      comments: 'Looking for strong UI/UX skills',
      projectClientName: 'Project Beta',
      recommendedInterviewPanel: 'Frontend Lead',
      recruiterAssigned: recruiter.id,
      attachments: null,
      candidatesMapped: 0,
      createdBy: hrManager.id
    });
    console.log('✅ Created job:', job2.jobTitle);

    // Create sample candidates
    const candidate1 = await db.create('candidates', {
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@example.com',
      phone: '+1-555-0123',
      location: 'San Francisco, CA',
      resumeUrl: 'https://example.com/resumes/john-smith.pdf',
      linkedinUrl: 'https://linkedin.com/in/johnsmith',
      portfolioUrl: 'https://johnsmith.dev',
      skills: JSON.stringify(['JavaScript', 'React', 'Node.js', 'Python', 'AWS']),
      experience: 5,
      education: JSON.stringify([
        {
          institution: 'University of California, Berkeley',
          degree: 'Bachelor of Science',
          fieldOfStudy: 'Computer Science',
          graduationDate: '2020-05-15',
          gpa: 3.8
        }
      ]),
      expectedSalary: 140000.00,
      noticePeriod: '2 weeks',
      source: 'linkedin',
      notes: 'Experienced full-stack developer with strong technical skills',
      status: 'new'
    });
    console.log('✅ Created candidate:', candidate1.email);

    const candidate2 = await db.create('candidates', {
      firstName: 'Emily',
      lastName: 'Rodriguez',
      email: 'emily.rodriguez@example.com',
      phone: '+1-555-0456',
      location: 'Austin, TX',
      resumeUrl: 'https://example.com/resumes/emily-rodriguez.pdf',
      linkedinUrl: 'https://linkedin.com/in/emilyrodriguez',
      portfolioUrl: 'https://emilyrodriguez.design',
      skills: JSON.stringify(['React', 'Vue.js', 'CSS', 'TypeScript', 'Figma']),
      experience: 3,
      education: JSON.stringify([
        {
          institution: 'Stanford University',
          degree: 'Bachelor of Arts',
          fieldOfStudy: 'Human-Computer Interaction',
          graduationDate: '2021-06-15',
          gpa: 3.9
        }
      ]),
      expectedSalary: 95000.00,
      noticePeriod: '4 weeks',
      source: 'website',
      notes: 'Frontend specialist with strong UX background',
      status: 'new'
    });
    console.log('✅ Created candidate:', candidate2.email);

    // Create sample applications
    const application1 = await db.create('applications', {
      candidateId: candidate1.id,
      jobRequisitionId: job1.id,
      status: 'screening',
      appliedDate: new Date().toISOString().split('T')[0],
      source: 'linkedin',
      coverLetter: 'I am very interested in this senior software engineer position...',
      resumeUrl: candidate1.resumeUrl,
      notes: 'Strong technical background, good fit for the role',
      score: 85,
      feedback: JSON.stringify({
        technical: 'Excellent',
        communication: 'Good',
        experience: 'Relevant'
      }),
      currentStage: 'Initial Screening',
      nextStage: 'Technical Interview'
    });
    console.log('✅ Created application for:', candidate1.email);

    const application2 = await db.create('applications', {
      candidateId: candidate2.id,
      jobRequisitionId: job2.id,
      status: 'applied',
      appliedDate: new Date().toISOString().split('T')[0],
      source: 'website',
      coverLetter: 'I would love to join your frontend team...',
      resumeUrl: candidate2.resumeUrl,
      notes: 'Great portfolio, strong design sense',
      score: 78,
      feedback: JSON.stringify({
        design: 'Excellent',
        technical: 'Good',
        portfolio: 'Outstanding'
      }),
      currentStage: 'Application Review',
      nextStage: 'Phone Screening'
    });
    console.log('✅ Created application for:', candidate2.email);

    // Create sample interviews
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 3);

    const interview1 = await db.create('interviews', {
      applicationId: application1.id,
      interviewerId: interviewer.id,
      scheduledDate: futureDate.toISOString().slice(0, 19).replace('T', ' '),
      duration: 60,
      type: 'technical',
      status: 'scheduled',
      location: 'Conference Room A',
      meetingLink: 'https://zoom.us/j/123456789',
      agenda: 'Technical discussion, coding exercise, system design',
      feedback: null,
      rating: null,
      recommendation: null,
      notes: 'First technical round for senior position'
    });
    console.log('✅ Created interview for application:', application1.id);

    // Create audit log entry
    await db.create('auditLogs', {
      userId: adminUser.id,
      action: 'SEED_DATABASE',
      resource: 'DATABASE',
      resourceId: 'seed-operation',
      details: JSON.stringify({
        message: 'Database seeded with sample data',
        usersCreated: 4,
        jobsCreated: 2,
        candidatesCreated: 2,
        applicationsCreated: 2,
        interviewsCreated: 1
      }),
      ipAddress: '127.0.0.1',
      userAgent: 'Seed Script'
    });
    console.log('✅ Created audit log entry');

    console.log('🎉 Database seeded successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('Admin: admin@ats.com / Password123');
    console.log('HR Manager: hr@ats.com / Password123');
    console.log('Recruiter: recruiter@ats.com / Password123');
    console.log('Interviewer: interviewer@ats.com / Password123');
    console.log('\n📊 Sample Data Created:');
    console.log('- 4 Users (Admin, HR Manager, Recruiter, Interviewer)');
    console.log('- 2 Job Requisitions (Senior Software Engineer, Frontend Developer)');
    console.log('- 2 Candidates (John Smith, Emily Rodriguez)');
    console.log('- 2 Applications');
    console.log('- 1 Scheduled Interview');
    console.log('\n🚀 You can now start the application with: npm run dev');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }

  process.exit(0);
}

// Run the seed function
seedDatabase();