require('dotenv').config();
const User = require('../src/models/User');
const JobRequisition = require('../src/models/JobRequisition');
const Candidate = require('../src/models/Candidate');
const fs = require('fs');
const path = require('path');

async function seedDatabase() {
  console.log('🌱 Seeding database...');

  try {

    // Create admin user
    const adminUser = await User.create({
      email: 'admin@ats.com',
      password: 'Password123',
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      department: 'IT'
    });
    console.log('✅ Created admin user:', adminUser.email);

    // Create HR Manager
    const hrManager = await User.create({
      email: 'hr@ats.com',
      password: 'Password123',
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: 'hr_manager',
      department: 'Human Resources'
    });
    console.log('✅ Created HR manager:', hrManager.email);

    // Create Recruiter
    const recruiter = await User.create({
      email: 'recruiter@ats.com',
      password: 'Password123',
      firstName: 'Mike',
      lastName: 'Davis',
      role: 'recruiter',
      department: 'Human Resources'
    });
    console.log('✅ Created recruiter:', recruiter.email);

    // Create sample job requisitions
    const job1 = await JobRequisition.create({
      title: 'Senior Software Engineer',
      department: 'Engineering',
      description: 'We are looking for a Senior Software Engineer to join our growing engineering team.',
      requirements: [
        '5+ years of software development experience',
        'Strong knowledge of JavaScript, React, and Node.js',
        'Experience with database design and management',
        'Excellent problem-solving skills'
      ].join(', '),
      responsibilities: 'Develop web applications, mentor junior developers, participate in code reviews',
      location: 'San Francisco, CA',
      employmentType: 'full-time',
      experienceLevel: 'senior',
      openPositions: 2,
      salaryRange: JSON.stringify({min: 120000, max: 180000, currency: 'USD'}),
      hiringManagerId: hrManager.id,
      recruiterId: recruiter.id,
      status: 'open',
      priority: 'high'
    });
    console.log('✅ Created job:', job1.title);

    const job2 = await JobRequisition.create({
      title: 'Frontend Developer',
      department: 'Engineering',
      description: 'Join our frontend team to build amazing user experiences.',
      requirements: [
        '3+ years of frontend development experience',
        'Proficiency in React and modern JavaScript',
        'Experience with CSS frameworks and responsive design',
        'Knowledge of version control systems'
      ].join(', '),
      responsibilities: 'Build user interfaces, implement responsive design, collaborate with designers',
      location: 'Remote',
      employmentType: 'full-time',
      experienceLevel: 'mid',
      openPositions: 1,
      salaryRange: JSON.stringify({min: 80000, max: 120000, currency: 'USD'}),
      hiringManagerId: hrManager.id,
      recruiterId: recruiter.id,
      status: 'open',
      priority: 'medium'
    });
    console.log('✅ Created job:', job2.title);

    // Create sample candidates
    const candidate1 = await Candidate.create({
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@example.com',
      phone: '+1-555-0123',
      location: 'San Francisco, CA',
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
      expectedSalary: 140000,
      noticePeriod: '2 weeks',
      source: 'linkedin',
      notes: 'Experienced full-stack developer',
      status: 'new'
    });
    console.log('✅ Created candidate:', candidate1.email);

    const candidate2 = await Candidate.create({
      firstName: 'Emily',
      lastName: 'Rodriguez',
      email: 'emily.rodriguez@example.com',
      phone: '+1-555-0456',
      location: 'Remote',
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
      expectedSalary: 95000,
      noticePeriod: '4 weeks',
      source: 'website',
      notes: 'Frontend specialist with strong UX background',
      status: 'new'
    });
    console.log('✅ Created candidate:', candidate2.email);

    console.log('🎉 Database seeded successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('Admin: admin@ats.com / Password123');
    console.log('HR Manager: hr@ats.com / Password123');
    console.log('Recruiter: recruiter@ats.com / Password123');
    console.log('\n🚀 You can now start the application with: npm run dev');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();