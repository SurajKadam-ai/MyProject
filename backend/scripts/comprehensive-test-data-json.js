const fs = require('fs');
const path = require('path');

async function createComprehensiveTestData() {
  try {
    console.log('🔗 Loading database...');

    // Read the current database
    const dbPath = path.join(__dirname, '../database/db.json');
    const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

    // Clear existing test data
    console.log('🧹 Clearing existing test data...');
    dbData.candidates = dbData.candidates?.filter(c => !c.id?.startsWith('test-')) || [];
    dbData.jobRequisitions = dbData.jobRequisitions?.filter(j => !j.id?.startsWith('test-')) || [];
    dbData.applications = dbData.applications?.filter(a => !a.id?.startsWith('test-')) || [];

    // ========== CANDIDATES ==========
    console.log('👥 Creating diverse candidates...');

    const newCandidates = [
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
        lastName: 'Rodriguez',
        email: 'emily.rodriguez.test@email.com',
        phone: '+1-555-0102',
        address: {
          street: '456 Innovation Ave',
          city: 'Austin',
          state: 'TX',
          zipCode: '78701',
          country: 'USA'
        },
        resumeUrl: null,
        portfolioUrl: null,
        linkedinUrl: 'https://linkedin.com/in/emilyrodriguez',
        skills: ['Python', 'Django', 'PostgreSQL', 'Redis', 'AWS', 'Docker'],
        experience: '3+ years',
        education: [
          {
            degree: 'MS Software Engineering',
            institution: 'UT Austin',
            graduationYear: 2021
          }
        ],
        workExperience: [
          {
            company: 'StartupXYZ',
            position: 'Backend Developer',
            startDate: '2021-06-01',
            endDate: null,
            description: 'Backend development with Python and Django'
          }
        ],
        status: 'active',
        source: 'referral',
        notes: [],
        tags: ['backend', 'python', 'django'],
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-candidate-003',
        firstName: 'Michael',
        lastName: 'Chen',
        email: 'michael.chen.test@email.com',
        phone: '+1-555-0103',
        address: {
          street: '789 Engineer Way',
          city: 'Seattle',
          state: 'WA',
          zipCode: '98101',
          country: 'USA'
        },
        resumeUrl: null,
        portfolioUrl: null,
        linkedinUrl: 'https://linkedin.com/in/michaelchen',
        skills: ['Java', 'Spring Boot', 'Microservices', 'Jenkins', 'Terraform', 'Leadership'],
        experience: '7+ years',
        education: [
          {
            degree: 'BS Computer Engineering',
            institution: 'University of Washington',
            graduationYear: 2017
          }
        ],
        workExperience: [
          {
            company: 'BigTech Inc',
            position: 'Lead Software Engineer',
            startDate: '2020-01-01',
            endDate: null,
            description: 'Lead engineering team and architect scalable solutions'
          }
        ],
        status: 'active',
        source: 'linkedin',
        notes: [],
        tags: ['java', 'leadership', 'senior'],
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-candidate-004',
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson.test@email.com',
        phone: '+1-555-0104',
        address: {
          street: '321 Design Blvd',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        resumeUrl: null,
        portfolioUrl: 'https://sarahdesigns.com',
        linkedinUrl: 'https://linkedin.com/in/sarahjohnson',
        skills: ['UI/UX Design', 'Figma', 'Adobe Creative Suite', 'User Research', 'Prototyping'],
        experience: '4+ years',
        education: [
          {
            degree: 'BFA Graphic Design',
            institution: 'Parsons School of Design',
            graduationYear: 2020
          }
        ],
        workExperience: [
          {
            company: 'DesignStudio',
            position: 'Senior UX Designer',
            startDate: '2021-03-01',
            endDate: null,
            description: 'Lead UX design for mobile and web applications'
          }
        ],
        status: 'active',
        source: 'job-board',
        notes: [],
        tags: ['design', 'ux', 'figma'],
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-candidate-005',
        firstName: 'David',
        lastName: 'Wilson',
        email: 'david.wilson.test@email.com',
        phone: '+1-555-0105',
        address: {
          street: '654 Data Lane',
          city: 'Boston',
          state: 'MA',
          zipCode: '02101',
          country: 'USA'
        },
        resumeUrl: null,
        portfolioUrl: null,
        linkedinUrl: 'https://linkedin.com/in/davidwilson',
        skills: ['Data Science', 'Python', 'Machine Learning', 'TensorFlow', 'SQL', 'Statistics'],
        experience: '6+ years',
        education: [
          {
            degree: 'PhD Data Science',
            institution: 'MIT',
            graduationYear: 2018
          }
        ],
        workExperience: [
          {
            company: 'DataTech',
            position: 'Senior Data Scientist',
            startDate: '2019-01-01',
            endDate: null,
            description: 'Apply machine learning to solve complex business problems'
          }
        ],
        status: 'active',
        source: 'direct',
        notes: [],
        tags: ['data-science', 'ml', 'phd'],
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-candidate-006',
        firstName: 'Lisa',
        lastName: 'Anderson',
        email: 'lisa.anderson.test@email.com',
        phone: '+1-555-0106',
        address: {
          street: '987 Product St',
          city: 'Chicago',
          state: 'IL',
          zipCode: '60601',
          country: 'USA'
        },
        resumeUrl: null,
        portfolioUrl: null,
        linkedinUrl: 'https://linkedin.com/in/lisaanderson',
        skills: ['Product Management', 'Agile', 'Scrum', 'Analytics', 'Strategy', 'Leadership'],
        experience: '8+ years',
        education: [
          {
            degree: 'MBA',
            institution: 'Northwestern Kellogg',
            graduationYear: 2016
          }
        ],
        workExperience: [
          {
            company: 'ProductCorp',
            position: 'Senior Product Manager',
            startDate: '2018-01-01',
            endDate: null,
            description: 'Drive product strategy and execution for core platform'
          }
        ],
        status: 'active',
        source: 'referral',
        notes: [],
        tags: ['product', 'strategy', 'mba'],
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-candidate-007',
        firstName: 'Alex',
        lastName: 'Thompson',
        email: 'alex.thompson.test@email.com',
        phone: '+1-555-0107',
        address: {
          street: '147 Cloud Ave',
          city: 'Denver',
          state: 'CO',
          zipCode: '80201',
          country: 'USA'
        },
        resumeUrl: null,
        portfolioUrl: null,
        linkedinUrl: 'https://linkedin.com/in/alexthompson',
        skills: ['DevOps', 'AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'Monitoring'],
        experience: '5+ years',
        education: [
          {
            degree: 'BS Information Technology',
            institution: 'Colorado State University',
            graduationYear: 2019
          }
        ],
        workExperience: [
          {
            company: 'CloudFirst',
            position: 'DevOps Engineer',
            startDate: '2020-01-01',
            endDate: null,
            description: 'Build and maintain cloud infrastructure and deployment pipelines'
          }
        ],
        status: 'active',
        source: 'career-fair',
        notes: [],
        tags: ['devops', 'aws', 'kubernetes'],
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-candidate-008',
        firstName: 'Maria',
        lastName: 'Garcia',
        email: 'maria.garcia.test@email.com',
        phone: '+1-555-0108',
        address: {
          street: '258 Marketing Blvd',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90210',
          country: 'USA'
        },
        resumeUrl: null,
        portfolioUrl: 'https://mariamarketing.com',
        linkedinUrl: 'https://linkedin.com/in/mariagarcia',
        skills: ['Marketing', 'Digital Marketing', 'SEO', 'Analytics', 'Content', 'Social Media'],
        experience: '4+ years',
        education: [
          {
            degree: 'BA Marketing',
            institution: 'UCLA',
            graduationYear: 2020
          }
        ],
        workExperience: [
          {
            company: 'GrowthCo',
            position: 'Marketing Manager',
            startDate: '2021-01-01',
            endDate: null,
            description: 'Lead marketing campaigns and drive brand awareness'
          }
        ],
        status: 'active',
        source: 'social-media',
        notes: [],
        tags: ['marketing', 'digital', 'seo'],
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    // Add candidates to database
    dbData.candidates = [...dbData.candidates, ...newCandidates];

    // ========== JOB REQUISITIONS ==========
    console.log('💼 Creating job requisitions across departments...');

    const newJobRequisitions = [
      {
        id: 'test-job-001',
        jobTitle: 'Senior Frontend Developer',
        requisitionDate: '2025-01-01',
        requisitionStatus: 'Approved',
        department: 'Engineering',
        requisitionOwner: '17589816942354q6jhbtjb',
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'San Francisco, CA',
        numberOfPositions: 2,
        salaryMin: 120000,
        salaryMax: 160000,
        jobDescription: 'We are looking for a senior frontend developer to lead our web development initiatives using React and TypeScript.',
        requiredSkills: 'React, TypeScript, JavaScript, HTML, CSS, GraphQL, AWS',
        experienceRequired: 5,
        expectedJoiningDate: '2025-03-01',
        priority: 'High',
        comments: 'Urgent requirement for Q1 projects',
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-job-002',
        jobTitle: 'Backend Engineer',
        requisitionDate: '2025-01-02',
        requisitionStatus: 'Approved',
        department: 'Engineering',
        requisitionOwner: '17589816942354q6jhbtjb',
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'Austin, TX',
        numberOfPositions: 1,
        salaryMin: 100000,
        salaryMax: 140000,
        jobDescription: 'Join our backend team to build scalable and robust server-side applications using Python and Django.',
        requiredSkills: 'Python, Django, PostgreSQL, Redis, AWS, Docker',
        experienceRequired: 3,
        expectedJoiningDate: '2025-02-15',
        priority: 'High',
        comments: 'Backend team expansion',
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-job-003',
        jobTitle: 'Lead Software Engineer',
        requisitionDate: '2025-01-03',
        requisitionStatus: 'Approved',
        department: 'Engineering',
        requisitionOwner: '17589816942354q6jhbtjb',
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'Seattle, WA',
        numberOfPositions: 1,
        salaryMin: 150000,
        salaryMax: 200000,
        jobDescription: 'Lead a team of engineers and architect scalable solutions using Java and microservices.',
        requiredSkills: 'Java, Spring Boot, Microservices, Leadership, Architecture, Jenkins',
        experienceRequired: 7,
        expectedJoiningDate: '2025-04-01',
        priority: 'Medium',
        comments: 'Leadership role for new team',
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-job-004',
        jobTitle: 'UX Designer',
        requisitionDate: '2025-01-04',
        requisitionStatus: 'Approved',
        department: 'Design',
        requisitionOwner: '17589816942354q6jhbtjb',
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'New York, NY',
        numberOfPositions: 1,
        salaryMin: 80000,
        salaryMax: 110000,
        jobDescription: 'Create beautiful and intuitive user experiences for our products using modern design tools.',
        requiredSkills: 'UI/UX Design, Figma, Adobe Creative Suite, User Research, Prototyping',
        experienceRequired: 4,
        expectedJoiningDate: '2025-03-15',
        priority: 'Medium',
        comments: 'Design team growth',
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-job-005',
        jobTitle: 'Data Scientist',
        requisitionDate: '2025-01-05',
        requisitionStatus: 'Approved',
        department: 'Data & Analytics',
        requisitionOwner: '17589816942354q6jhbtjb',
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'Boston, MA',
        numberOfPositions: 1,
        salaryMin: 130000,
        salaryMax: 170000,
        jobDescription: 'Apply machine learning and statistical analysis to solve complex business problems.',
        requiredSkills: 'Python, Machine Learning, TensorFlow, SQL, Statistics, Data Analysis',
        experienceRequired: 6,
        expectedJoiningDate: '2025-02-01',
        priority: 'High',
        comments: 'AI initiative expansion',
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-job-006',
        jobTitle: 'Product Manager',
        requisitionDate: '2025-01-06',
        requisitionStatus: 'Approved',
        department: 'Product',
        requisitionOwner: '17589816942354q6jhbtjb',
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'Remote',
        numberOfPositions: 1,
        salaryMin: 140000,
        salaryMax: 180000,
        jobDescription: 'Drive product strategy and execution for our core platform and new feature development.',
        requiredSkills: 'Product Management, Agile, Strategy, Analytics, Leadership, Communication',
        experienceRequired: 8,
        expectedJoiningDate: '2025-03-01',
        priority: 'High',
        comments: 'Remote-first position',
        createdBy: '17589816942354q6jhbtjb',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    // Add job requisitions to database
    dbData.jobRequisitions = [...dbData.jobRequisitions, ...newJobRequisitions];

    // ========== APPLICATIONS IN VARIOUS STAGES ==========
    console.log('📋 Creating applications in all workflow stages...');

    const newApplications = [
      // NEW APPLICATIONS
      {
        id: 'test-app-001',
        candidateId: 'test-candidate-001',
        jobRequisitionId: 'test-job-001',
        status: 'applied',
        stage: 'application',
        appliedDate: '2025-01-15T10:00:00Z',
        source: 'direct',
        coverLetter: 'I am excited to apply for the Senior Frontend Developer position. My 5+ years of experience with React and TypeScript make me a perfect fit for this role.',
        notes: 'Strong candidate with excellent technical background',
        rating: null,
        documents: [],
        createdAt: '2025-01-15T10:00:00Z',
        updatedAt: '2025-01-15T10:00:00Z'
      },
      {
        id: 'test-app-002',
        candidateId: 'test-candidate-004',
        jobRequisitionId: 'test-job-004',
        status: 'applied',
        stage: 'application',
        appliedDate: '2025-01-16T09:30:00Z',
        source: 'job-board',
        coverLetter: 'As a UX Designer with 4+ years of experience, I would love to contribute to your design team.',
        notes: 'Great portfolio showcased',
        rating: null,
        documents: [],
        createdAt: '2025-01-16T09:30:00Z',
        updatedAt: '2025-01-16T09:30:00Z'
      },

      // SCREENING STAGE
      {
        id: 'test-app-003',
        candidateId: 'test-candidate-002',
        jobRequisitionId: 'test-job-002',
        status: 'screening',
        stage: 'phone-screen',
        appliedDate: '2025-01-10T14:00:00Z',
        source: 'referral',
        coverLetter: 'Referred by John Doe. I have strong backend development skills with Python and Django.',
        notes: 'Phone screening scheduled for tomorrow',
        rating: null,
        documents: [],
        createdAt: '2025-01-10T14:00:00Z',
        updatedAt: '2025-01-17T10:00:00Z'
      },
      {
        id: 'test-app-004',
        candidateId: 'test-candidate-007',
        jobRequisitionId: 'test-job-001',
        status: 'screening',
        stage: 'phone-screen',
        appliedDate: '2025-01-12T11:00:00Z',
        source: 'career-fair',
        coverLetter: 'Met at the tech career fair. Excited about the DevOps opportunity.',
        notes: 'Impressive background in cloud infrastructure',
        rating: null,
        documents: [],
        createdAt: '2025-01-12T11:00:00Z',
        updatedAt: '2025-01-17T14:00:00Z'
      },

      // SHORTLISTED/INTERVIEW SCHEDULED
      {
        id: 'test-app-005',
        candidateId: 'test-candidate-003',
        jobRequisitionId: 'test-job-003',
        status: 'shortlisted',
        stage: 'technical-interview',
        appliedDate: '2025-01-08T16:00:00Z',
        source: 'direct',
        coverLetter: 'I would like to apply for the Lead Software Engineer position. My 7+ years of experience in Java and microservices architecture would be valuable.',
        notes: 'Technical interview scheduled with the team lead',
        rating: 4,
        documents: [],
        createdAt: '2025-01-08T16:00:00Z',
        updatedAt: '2025-01-18T09:00:00Z'
      },
      {
        id: 'test-app-006',
        candidateId: 'test-candidate-005',
        jobRequisitionId: 'test-job-005',
        status: 'interview-scheduled',
        stage: 'technical-interview',
        appliedDate: '2025-01-05T13:00:00Z',
        source: 'linkedin',
        coverLetter: 'PhD in Data Science with 6+ years of industry experience. Excited about applying ML to business problems.',
        notes: 'First round technical interview completed - moving to final round',
        rating: 5,
        documents: [],
        createdAt: '2025-01-05T13:00:00Z',
        updatedAt: '2025-01-18T15:00:00Z'
      },

      // INTERVIEWED
      {
        id: 'test-app-007',
        candidateId: 'test-candidate-006',
        jobRequisitionId: 'test-job-006',
        status: 'interviewed',
        stage: 'final-interview',
        appliedDate: '2025-01-03T12:00:00Z',
        source: 'direct',
        coverLetter: 'MBA with 8+ years of product management experience. Ready to drive product strategy.',
        notes: 'Completed all interview rounds - awaiting final decision',
        rating: 4,
        documents: [],
        createdAt: '2025-01-03T12:00:00Z',
        updatedAt: '2025-01-19T10:00:00Z'
      },

      // OFFER STAGE
      {
        id: 'test-app-008',
        candidateId: 'test-candidate-008',
        jobRequisitionId: 'test-job-004',
        status: 'offer',
        stage: 'offer-negotiation',
        appliedDate: '2024-12-28T10:00:00Z',
        source: 'social-media',
        coverLetter: 'Marketing Manager with 4+ years of digital marketing experience.',
        notes: 'Offer extended - negotiating start date and salary',
        rating: 4,
        documents: [],
        createdAt: '2024-12-28T10:00:00Z',
        updatedAt: '2025-01-20T14:00:00Z'
      },

      // HIRED
      {
        id: 'test-app-009',
        candidateId: 'test-candidate-001',
        jobRequisitionId: 'test-job-002',
        status: 'hired',
        stage: 'offer-negotiation',
        appliedDate: '2024-12-20T09:00:00Z',
        source: 'referral',
        coverLetter: 'Though this is for backend, my business development background brings unique perspective.',
        notes: 'Offer accepted - starting next month',
        rating: 5,
        documents: [],
        createdAt: '2024-12-20T09:00:00Z',
        updatedAt: '2025-01-21T10:00:00Z'
      },

      // REJECTED
      {
        id: 'test-app-010',
        candidateId: 'test-candidate-008',
        jobRequisitionId: 'test-job-003',
        status: 'rejected',
        stage: 'phone-screen',
        appliedDate: '2025-01-14T15:00:00Z',
        source: 'direct',
        coverLetter: 'Marketing professional looking to transition into technical leadership.',
        notes: 'Skills mismatch - rejected after phone screen',
        rating: 2,
        documents: [],
        createdAt: '2025-01-14T15:00:00Z',
        updatedAt: '2025-01-22T11:00:00Z'
      },

      // ON HOLD
      {
        id: 'test-app-011',
        candidateId: 'test-candidate-002',
        jobRequisitionId: 'test-job-001',
        status: 'on-hold',
        stage: 'technical-interview',
        appliedDate: '2025-01-11T08:00:00Z',
        source: 'direct',
        coverLetter: 'Also interested in frontend opportunities to expand my skillset.',
        notes: 'Strong candidate but position on hold due to budget review',
        rating: 4,
        documents: [],
        createdAt: '2025-01-11T08:00:00Z',
        updatedAt: '2025-01-23T09:00:00Z'
      }
    ];

    // Add applications to database
    dbData.applications = [...dbData.applications, ...newApplications];

    // ========== SAVE TO FILE ==========
    console.log('💾 Saving to database...');
    fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2));

    // ========== SUMMARY ==========
    console.log('\n🎉 COMPREHENSIVE TEST DATA CREATED SUCCESSFULLY!\n');

    console.log('📊 SUMMARY:');
    console.log(`👥 Candidates: ${newCandidates.length} added`);
    console.log(`💼 Job Requisitions: ${newJobRequisitions.length} added`);
    console.log(`📋 Applications: ${newApplications.length} added\n`);

    console.log('📈 APPLICATION STATUS BREAKDOWN:');
    const statusCounts = {};
    newApplications.forEach(app => {
      statusCounts[app.status] = (statusCounts[app.status] || 0) + 1;
    });

    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`   ${status}: ${count} applications`);
    });

    console.log('\n🏢 DEPARTMENT BREAKDOWN:');
    const deptCounts = {};
    newJobRequisitions.forEach(job => {
      deptCounts[job.department] = (deptCounts[job.department] || 0) + 1;
    });

    Object.entries(deptCounts).forEach(([dept, count]) => {
      console.log(`   ${dept}: ${count} job requisitions`);
    });

    console.log('\n🌍 LOCATION DIVERSITY:');
    const locationCounts = {};
    newCandidates.forEach(candidate => {
      const city = candidate.address.city;
      locationCounts[city] = (locationCounts[city] || 0) + 1;
    });

    Object.entries(locationCounts).forEach(([location, count]) => {
      console.log(`   ${location}: ${count} candidates`);
    });

    console.log('\n✨ TEST SCENARIOS COVERED:');
    console.log('   ✅ New applications requiring screening');
    console.log('   ✅ Active screening processes');
    console.log('   ✅ Scheduled and completed interviews');
    console.log('   ✅ Offer negotiations');
    console.log('   ✅ Successful hires');
    console.log('   ✅ Rejected applications');
    console.log('   ✅ Applications on hold');
    console.log('   ✅ Multiple departments and roles');
    console.log('   ✅ Geographic diversity');
    console.log('   ✅ Various experience levels');
    console.log('   ✅ Different application sources');
    console.log('   ✅ Realistic candidate profiles');
    console.log('   ✅ Complete workflow coverage');

    console.log('\n🚀 Ready for testing!');
    console.log('Visit http://localhost:3000/applications to explore the workflow');
    console.log('\n💡 Test Features:');
    console.log('   🔍 Try different filter combinations');
    console.log('   📊 Sort by different columns');
    console.log('   🎯 Click on application IDs to view details');
    console.log('   📝 Navigate through all workflow tabs');
    console.log('   ⭐ Test screening ratings and recommendations');
    console.log('   📅 Schedule and manage interviews');
    console.log('   💼 Process offers and onboarding');

  } catch (error) {
    console.error('❌ Error creating comprehensive test data:', error.message);
    console.error(error);
  }
}

// Run the script
createComprehensiveTestData();