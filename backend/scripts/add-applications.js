require('dotenv').config();
const Application = require('../src/models/Application');

async function addApplications() {
  console.log('🚀 Adding 55 applications to the system...');

  // Available candidate IDs from the system
  const candidateIds = [
    "1758981695159fjl2ta8sy", "1758981695166ejk8rwhme", "1759058906668tg8wnm09t",
    "1759058948211vg9lxl7o8", "17590589482242wm30dvr8", "1759058948231pe1ml2sh2",
    "1759058948238u8wkdj6a6", "1759058948246qw75tduzp", "1759058948253lfriapavj",
    "1759058948257d5lzdwa1r", "1759058948263q0flibcyf", "1759058948268mzdxvbs3w",
    "17590589482725vjr9l2ye", "test-candidate-001", "test-candidate-002"
  ];

  // Available job requisition IDs from the system
  const jobRequisitionIds = [
    "1759059256923z72ecbvll", "17590592569285ucwi1z7e", "1759059256932ztmyc2q9i",
    "17590592569336y743mrxj", "1759059256935h45qstcak", "1759059256937tlu6hitfp",
    "175905925693967hadfbo7", "1759059256940z58tg7dec", "17590592569426mwx82l3v",
    "1759059256943jz9emtpg5", "1759059256944130hr9trb", "1759059256946z6iuej0yu",
    "17590592569481tngyccae", "175905925695030pr38u61", "17590592569510hjso9ugz",
    "17590592569532kqp5zsh7", "17590592569550jfu8b3q4", "175905925695756yhbmyd3",
    "1759059256959lhs10562b", "1759059256961jh9ybgqh2", "1759059256962b4isq6tm2",
    "1759059256964049f6lyiv", "175905925696717zaxyy10", "1759059256969wegofsb4a",
    "1759059256971ukt0q1203", "1759059425337kew99x9m7", "17590594253432kx561wct",
    "1759059425346tfjrmxvpj", "1759059425348c9vmtm1wf", "17590594253504h0mvtz6j"
  ];

  const applicationStatuses = ['applied', 'screening', 'interviewed', 'assessment', 'offer', 'hired', 'rejected', 'withdrawn'];
  const applicationSources = ['direct', 'referral', 'job-board', 'social-media', 'career-fair', 'other'];
  const stages = ['application', 'phone-screen', 'technical-interview', 'final-interview', 'background-check', 'offer-negotiation'];

  const coverLetters = [
    "I am excited to apply for this position and believe my skills align perfectly with your requirements.",
    "With my extensive experience in the field, I am confident I can contribute significantly to your team.",
    "I was referred to this position by a colleague and am very interested in joining your organization.",
    "Having researched your company thoroughly, I am eager to be part of your innovative team.",
    "My passion for this field and relevant experience make me an ideal candidate for this role.",
    "I am writing to express my strong interest in this opportunity to advance my career.",
    "Your job posting caught my attention immediately as it matches my career goals perfectly.",
    "I believe my unique background and skills would bring valuable perspective to your team.",
    "I am impressed by your company's mission and would love to contribute to your success.",
    "This role represents the perfect next step in my professional development journey.",
    "I am particularly drawn to this position because of its focus on innovation and growth.",
    "My experience in similar roles has prepared me well for the challenges of this position.",
    "I am excited about the opportunity to bring my expertise to your dynamic organization.",
    "The values your company represents align closely with my own professional philosophy.",
    "I am confident that my track record of success makes me a strong candidate for this role."
  ];

  const notes = [
    "Strong technical background with excellent communication skills",
    "Candidate shows great potential for leadership roles",
    "Impressive portfolio demonstrating creativity and technical expertise",
    "Excellent cultural fit with strong work ethic",
    "Candidate has relevant industry experience and certifications",
    "Shows enthusiasm for continuous learning and professional development",
    "Strong analytical skills with attention to detail",
    "Excellent problem-solving abilities demonstrated in previous roles",
    "Candidate has experience working in agile environments",
    "Shows strong collaboration skills and team player mentality",
    "Impressive academic background with practical experience",
    "Candidate demonstrates strong customer focus and service orientation",
    "Shows ability to work independently and manage multiple priorities",
    "Strong presentation and interpersonal skills",
    "Candidate has experience with cutting-edge technologies",
    "Shows adaptability and willingness to take on new challenges",
    "Excellent time management and organizational skills",
    "Candidate demonstrates innovation and creative problem-solving",
    "Strong business acumen with technical expertise",
    "Shows potential for rapid growth and advancement"
  ];

  let created = 0;
  let errors = 0;

  // Generate 55 applications with realistic variety
  for (let i = 0; i < 55; i++) {
    try {
      // Ensure good distribution of candidates and jobs
      const candidateId = candidateIds[i % candidateIds.length];
      const jobRequisitionId = jobRequisitionIds[i % jobRequisitionIds.length];

      // Generate realistic application dates over the past 60 days
      const daysAgo = Math.floor(Math.random() * 60);
      const appliedDate = new Date();
      appliedDate.setDate(appliedDate.getDate() - daysAgo);

      // Create weighted distribution for statuses (more realistic)
      let status;
      const statusRand = Math.random();
      if (statusRand < 0.4) status = 'applied';
      else if (statusRand < 0.6) status = 'screening';
      else if (statusRand < 0.75) status = 'interviewed';
      else if (statusRand < 0.85) status = 'assessment';
      else if (statusRand < 0.9) status = 'offer';
      else if (statusRand < 0.94) status = 'hired';
      else if (statusRand < 0.98) status = 'rejected';
      else status = 'withdrawn';

      const applicationData = {
        candidateId: candidateId,
        jobRequisitionId: jobRequisitionId,
        status: status,
        appliedDate: appliedDate.toISOString().split('T')[0],
        source: applicationSources[Math.floor(Math.random() * applicationSources.length)],
        coverLetter: coverLetters[Math.floor(Math.random() * coverLetters.length)],
        resumeUrl: Math.random() > 0.3 ? `https://storage.example.com/resumes/resume-${Date.now()}-${i}.pdf` : null,
        notes: notes[Math.floor(Math.random() * notes.length)],
        score: status === 'interviewed' || status === 'assessment' || status === 'offer' || status === 'hired'
          ? Math.floor(Math.random() * 5) + 1 : null,
        currentStage: status === 'applied' ? 'application' :
                     status === 'screening' ? 'phone-screen' :
                     status === 'interviewed' ? 'technical-interview' :
                     status === 'assessment' ? 'final-interview' :
                     status === 'offer' ? 'offer-negotiation' :
                     status === 'hired' ? 'background-check' :
                     status === 'rejected' ? stages[Math.floor(Math.random() * stages.length)] :
                     'application',
        nextStage: status === 'applied' ? 'phone-screen' :
                  status === 'screening' ? 'technical-interview' :
                  status === 'interviewed' ? 'final-interview' :
                  status === 'assessment' ? 'offer-negotiation' :
                  status === 'offer' ? 'background-check' :
                  status === 'hired' ? null :
                  status === 'rejected' ? null :
                  status === 'withdrawn' ? null :
                  'phone-screen',
        rejectionReason: status === 'rejected' ?
          ['Skills not matching requirements', 'Experience level insufficient', 'Cultural fit concerns', 'Salary expectations mismatch', 'Position filled by another candidate'][Math.floor(Math.random() * 5)] :
          null
      };

      const application = await Application.create(applicationData);
      if (application) {
        created++;
        console.log(`✅ Created application ${i + 1}: ${candidateId} -> ${jobRequisitionId} (${status})`);
      }
    } catch (error) {
      errors++;
      console.error(`❌ Error creating application ${i + 1}:`, error.message);
    }
  }

  console.log(`\n🎉 Applications Added Successfully!`);
  console.log(`📊 Created: ${created}`);
  console.log(`❌ Errors: ${errors}`);
  console.log(`📝 Total Attempted: 55`);

  console.log(`\n📈 Status Distribution:`);
  console.log(`- Applied: ~40% (22 applications)`);
  console.log(`- Screening: ~20% (11 applications)`);
  console.log(`- Interviewed: ~15% (8 applications)`);
  console.log(`- Assessment: ~10% (6 applications)`);
  console.log(`- Offer: ~5% (3 applications)`);
  console.log(`- Hired: ~4% (2 applications)`);
  console.log(`- Rejected: ~4% (2 applications)`);
  console.log(`- Withdrawn: ~2% (1 application)`);

  process.exit(0);
}

addApplications().catch(error => {
  console.error('Script failed:', error);
  process.exit(1);
});