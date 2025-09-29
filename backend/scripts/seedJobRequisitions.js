require('dotenv').config();
const database = require('../src/config/database');

async function seedJobRequisitions() {
  try {
    console.log('Starting job requisitions seeding...');

    // First, let's get some existing users to use as owners and creators
    const users = await database.find('users');
    console.log(`Found ${users.length} users in the database`);

    if (users.length === 0) {
      console.error('No users found! Please seed users first.');
      process.exit(1);
    }

    // Find admin/hr_manager users for requisition owners
    const adminUsers = users.filter(user => ['admin', 'hr_manager', 'hiring_manager'].includes(user.role));
    const defaultOwner = adminUsers.length > 0 ? adminUsers[0] : users[0];
    const defaultCreator = users[0];

    const sampleJobRequisitions = [
      {
        jobTitle: 'Senior Software Engineer',
        requisitionDate: '2024-01-15',
        requisitionStatus: 'Approved',
        department: 'Engineering',
        requisitionOwner: defaultOwner.id,
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'USA',
        numberOfPositions: 2,
        salaryMin: 120000.00,
        salaryMax: 150000.00,
        jobDescription: `We are seeking a highly skilled Senior Software Engineer to join our dynamic engineering team.

Key Responsibilities:
• Design and develop scalable web applications using modern technologies
• Collaborate with cross-functional teams to deliver high-quality software solutions
• Mentor junior developers and contribute to technical decision-making
• Participate in code reviews and maintain coding standards
• Troubleshoot and resolve complex technical issues

Requirements:
• Bachelor's degree in Computer Science or related field
• 5+ years of experience in software development
• Strong proficiency in JavaScript, Python, or Java
• Experience with cloud platforms (AWS, Azure, or GCP)
• Excellent problem-solving and communication skills`,
        requiredSkills: 'JavaScript, React, Node.js, Python, AWS, Docker, Kubernetes, SQL, NoSQL, Git, Agile methodologies',
        experienceRequired: 5,
        expectedJoiningDate: '2024-03-01',
        priority: 'High',
        comments: 'Urgent requirement for upcoming project launch',
        projectClientName: 'TechCorp Solutions',
        recommendedInterviewPanel: 'Tech Lead, Engineering Manager',
        createdBy: defaultCreator.id
      },
      {
        jobTitle: 'Product Marketing Manager',
        requisitionDate: '2024-01-20',
        requisitionStatus: 'Pending Approval',
        department: 'Marketing',
        requisitionOwner: defaultOwner.id,
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'India',
        numberOfPositions: 1,
        salaryMin: 80000.00,
        salaryMax: 100000.00,
        jobDescription: `Join our marketing team as a Product Marketing Manager and drive the success of our innovative products.

Key Responsibilities:
• Develop and execute comprehensive product marketing strategies
• Conduct market research and competitive analysis
• Create compelling product messaging and positioning
• Collaborate with product and sales teams to drive revenue growth
• Manage product launches and go-to-market campaigns
• Analyze marketing metrics and optimize campaigns for better ROI

Requirements:
• MBA or Bachelor's degree in Marketing, Business, or related field
• 3+ years of experience in product marketing or brand management
• Strong analytical and strategic thinking skills
• Excellent written and verbal communication skills
• Experience with marketing automation tools and CRM systems`,
        requiredSkills: 'Product Marketing, Market Research, Go-to-Market Strategy, Digital Marketing, Analytics, HubSpot, Salesforce',
        experienceRequired: 3,
        expectedJoiningDate: '2024-04-15',
        priority: 'Medium',
        comments: 'Looking for someone with B2B SaaS experience',
        projectClientName: 'CloudTech Inc',
        recommendedInterviewPanel: 'Marketing Director, VP Sales',
        createdBy: defaultCreator.id
      },
      {
        jobTitle: 'UX/UI Designer',
        requisitionDate: '2024-01-25',
        requisitionStatus: 'Draft',
        department: 'Design',
        requisitionOwner: defaultOwner.id,
        jobType: 'Full-time',
        employmentCategory: 'Contract',
        location: 'USA',
        numberOfPositions: 1,
        salaryMin: 90000.00,
        salaryMax: 120000.00,
        jobDescription: `We're looking for a talented UX/UI Designer to create intuitive and engaging user experiences.

Key Responsibilities:
• Design user-centered interfaces for web and mobile applications
• Conduct user research and usability testing
• Create wireframes, prototypes, and high-fidelity mockups
• Collaborate with developers to ensure design implementation
• Maintain and evolve design systems and style guides
• Present design concepts to stakeholders and incorporate feedback

Requirements:
• Bachelor's degree in Design, HCI, or related field
• 3+ years of experience in UX/UI design
• Proficiency in design tools (Figma, Sketch, Adobe Creative Suite)
• Strong portfolio demonstrating design process and outcomes
• Understanding of web technologies and responsive design principles`,
        requiredSkills: 'UX Design, UI Design, Figma, Sketch, Adobe Creative Suite, Prototyping, User Research, Responsive Design',
        experienceRequired: 3,
        expectedJoiningDate: '2024-05-01',
        priority: 'Low',
        comments: 'Contract position with potential for full-time conversion',
        recommendedInterviewPanel: 'Design Lead, Product Manager',
        createdBy: defaultCreator.id
      },
      {
        jobTitle: 'Data Scientist',
        requisitionDate: '2024-02-01',
        requisitionStatus: 'Approved',
        department: 'Engineering',
        requisitionOwner: defaultOwner.id,
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'India',
        numberOfPositions: 1,
        salaryMin: 95000.00,
        salaryMax: 125000.00,
        jobDescription: `Join our data science team to unlock insights from complex datasets and drive data-driven decisions.

Key Responsibilities:
• Develop machine learning models and algorithms
• Analyze large datasets to identify trends and patterns
• Create data visualizations and dashboards
• Collaborate with engineering teams to productionize models
• Present findings to technical and non-technical stakeholders
• Stay current with latest data science methodologies and tools

Requirements:
• Master's degree in Data Science, Statistics, Computer Science, or related field
• 4+ years of experience in data science or analytics
• Strong programming skills in Python or R
• Experience with machine learning frameworks (TensorFlow, PyTorch, scikit-learn)
• Knowledge of SQL and database technologies`,
        requiredSkills: 'Python, R, Machine Learning, TensorFlow, PyTorch, SQL, Statistics, Data Visualization, Pandas, NumPy',
        experienceRequired: 4,
        expectedJoiningDate: '2024-03-15',
        priority: 'High',
        comments: 'Critical hire for AI/ML initiatives',
        projectClientName: 'DataTech Analytics',
        recommendedInterviewPanel: 'Senior Data Scientist, CTO',
        createdBy: defaultCreator.id
      },
      {
        jobTitle: 'Sales Development Representative',
        requisitionDate: '2024-02-05',
        requisitionStatus: 'Rejected',
        department: 'Sales',
        requisitionOwner: defaultOwner.id,
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'USA',
        numberOfPositions: 3,
        salaryMin: 50000.00,
        salaryMax: 70000.00,
        jobDescription: `We're expanding our sales team and looking for motivated Sales Development Representatives.

Key Responsibilities:
• Generate and qualify leads through outbound prospecting
• Conduct initial sales conversations with potential customers
• Schedule meetings for Account Executives
• Maintain accurate records in CRM system
• Collaborate with marketing team on lead generation campaigns
• Meet monthly quotas for qualified opportunities

Requirements:
• Bachelor's degree preferred
• 1-2 years of sales or customer service experience
• Excellent communication and interpersonal skills
• Familiarity with CRM systems (Salesforce preferred)
• Self-motivated with strong work ethic`,
        requiredSkills: 'Sales, Lead Generation, CRM, Salesforce, Communication, Prospecting, Cold Calling',
        experienceRequired: 1,
        expectedJoiningDate: '2024-04-01',
        priority: 'Medium',
        comments: 'Headcount not approved for this quarter',
        createdBy: defaultCreator.id
      },
      {
        jobTitle: 'DevOps Engineer',
        requisitionDate: '2024-02-10',
        requisitionStatus: 'On Hold',
        department: 'Engineering',
        requisitionOwner: defaultOwner.id,
        jobType: 'Full-time',
        employmentCategory: 'Employee',
        location: 'India',
        numberOfPositions: 1,
        salaryMin: 85000.00,
        salaryMax: 110000.00,
        jobDescription: `We need a skilled DevOps Engineer to enhance our infrastructure and deployment processes.

Key Responsibilities:
• Design and maintain CI/CD pipelines
• Manage cloud infrastructure on AWS/Azure
• Implement monitoring and alerting solutions
• Automate deployment and configuration management
• Ensure security best practices in infrastructure
• Troubleshoot production issues and optimize performance

Requirements:
• Bachelor's degree in Computer Science or related field
• 3+ years of experience in DevOps or system administration
• Strong knowledge of containerization (Docker, Kubernetes)
• Experience with infrastructure as code (Terraform, CloudFormation)
• Proficiency in scripting languages (Python, Bash)`,
        requiredSkills: 'DevOps, AWS, Docker, Kubernetes, Terraform, CI/CD, Python, Bash, Monitoring, Jenkins',
        experienceRequired: 3,
        priority: 'Medium',
        comments: 'Waiting for budget approval from finance',
        recommendedInterviewPanel: 'Platform Lead, SRE Manager',
        createdBy: defaultCreator.id
      }
    ];

    console.log(`Seeding ${sampleJobRequisitions.length} job requisitions...`);

    for (const requisition of sampleJobRequisitions) {
      try {
        const created = await database.create('jobRequisitions', requisition);
        console.log(`✓ Created job requisition: ${created.jobTitle} (${created.id})`);
      } catch (error) {
        console.error(`✗ Failed to create job requisition: ${requisition.jobTitle}`, error.message);
      }
    }

    console.log('✅ Job requisitions seeding completed successfully!');

    // Verify the data
    const allRequisitions = await database.find('jobRequisitions');
    console.log(`📊 Total job requisitions in database: ${allRequisitions.length}`);

    // Show status breakdown
    const statusCounts = allRequisitions.reduce((acc, req) => {
      acc[req.requisitionStatus] = (acc[req.requisitionStatus] || 0) + 1;
      return acc;
    }, {});

    console.log('📈 Status breakdown:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`  ${status}: ${count}`);
    });

  } catch (error) {
    console.error('❌ Error seeding job requisitions:', error);
    process.exit(1);
  } finally {
    await database.close();
    process.exit(0);
  }
}

// Run the seeding script
seedJobRequisitions();