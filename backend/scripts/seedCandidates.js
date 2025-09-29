require('dotenv').config();
const Candidate = require('../src/models/Candidate');

async function seedCandidates() {
  console.log('🌱 Seeding candidates...');

  try {
    // Create sample candidates
    const candidate1 = await Candidate.create({
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@example.com',
      phone: '+1-555-0123',
      currentLocation: 'San Francisco, CA',
      totalExperience: 5,
      primarySkills: 'JavaScript, React, Node.js',
      otherSkills: 'Python, AWS, Docker',
      expectedSalary: 140000,
      noticePeriod: '30 Days',
      source: 'Career Site',
      status: 'New',
      resumeUrl: null // Draft candidate
    });
    console.log('✅ Created candidate:', candidate1.email);

    const candidate2 = await Candidate.create({
      firstName: 'Emily',
      lastName: 'Rodriguez',
      email: 'emily.rodriguez@example.com',
      phone: '+1-555-0456',
      currentLocation: 'Remote',
      totalExperience: 3,
      primarySkills: 'React, Vue.js, CSS',
      otherSkills: 'TypeScript, Figma, UX Design',
      expectedSalary: 95000,
      noticePeriod: '45 Days',
      source: 'Job Board',
      status: 'New',
      resumeUrl: null // Draft candidate
    });
    console.log('✅ Created candidate:', candidate2.email);

    const candidate3 = await Candidate.create({
      firstName: 'Michael',
      lastName: 'Johnson',
      email: 'michael.johnson@example.com',
      phone: '+1-555-0789',
      currentLocation: 'Austin, TX',
      totalExperience: 7,
      primarySkills: 'Python, Django, PostgreSQL',
      otherSkills: 'Redis, Kubernetes, Jenkins',
      expectedSalary: 160000,
      noticePeriod: '60 Days',
      source: 'Referral',
      status: 'In Progress',
      resumeUrl: null // Draft candidate
    });
    console.log('✅ Created candidate:', candidate3.email);

    console.log('🎉 Candidates seeded successfully!');
    console.log('\n📋 Sample Candidates Created:');
    console.log('1. John Smith (john.smith@example.com) - JavaScript/React Developer');
    console.log('2. Emily Rodriguez (emily.rodriguez@example.com) - Frontend Developer');
    console.log('3. Michael Johnson (michael.johnson@example.com) - Backend Developer');

  } catch (error) {
    console.error('❌ Error seeding candidates:', error);
    process.exit(1);
  }
}

// Run the seed function
seedCandidates();