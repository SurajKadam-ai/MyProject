require('dotenv').config();
const Application = require('../src/models/Application');

async function addMoreApplications() {
  console.log('🚀 Adding more applications to reach 50+ total...');

  // Available candidate IDs from the system
  const candidateIds = [
    "1758981695159fjl2ta8sy", "1758981695166ejk8rwhme", "1759058906668tg8wnm09t",
    "1759058948211vg9lxl7o8", "17590589482242wm30dvr8", "1759058948231pe1ml2sh2",
    "1759058948238u8wkdj6a6", "1759058948246qw75tduzp", "1759058948253lfriapavj",
    "1759058948257d5lzdwa1r", "1759058948263q0flibcyf", "1759058948268mzdxvbs3w",
    "17590589482725vjr9l2ye", "test-candidate-001", "test-candidate-002"
  ];

  // Extended job requisition IDs to ensure uniqueness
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
    "1759059425346tfjrmxvpj", "1759059425348c9vmtm1wf", "17590594253504h0mvtz6j",
    "17590594253514wfvlzqg7", "1759059425353c81uv2nq0", "1759059425355q31t8zdsi",
    "1759059425356avy5tnr0l", "1759059425357ajzm4rwnf", "1759059425358a3l1z7xbj",
    "1759059425359cw9dlphzg", "1759059425360vtz8auvjx", "1759059425361g5bvt1wny",
    "17590594253620zw4ltcpd", "17590594253638lth8dzvw", "1759059425364u6frcvr1w",
    "1759059425365e4s18d1vn", "17590594253661h0g73d8m", "17590594253671p8p4e4t8",
    "17590594253682gzh18qx5", "1759059425369v6vqvjd3e", "1759059425370eqv4x4s7s",
    "1759059425371rng7lqv4p", "17590594253725xvjqz6br", "1759059425373y4yqg8zgh"
  ];

  // Valid statuses that match database enum
  const applicationStatuses = ['applied', 'screening', 'interviewed', 'assessment', 'offer', 'hired', 'rejected', 'withdrawn'];
  const applicationSources = ['direct', 'referral', 'job-board', 'social-media', 'career-fair', 'other'];

  const coverLetters = [
    "I am excited to apply for this position and believe my skills align perfectly.",
    "With my extensive experience, I am confident I can contribute significantly.",
    "I was referred to this position by a colleague and am very interested.",
    "Having researched your company, I am eager to be part of your team.",
    "My passion for this field makes me an ideal candidate for this role.",
    "I am writing to express my strong interest in this opportunity.",
    "Your job posting caught my attention as it matches my career goals.",
    "I believe my background would bring valuable perspective to your team.",
    "I am impressed by your company's mission and would love to contribute.",
    "This role represents the perfect next step in my career.",
    "I am particularly drawn to this position's focus on innovation.",
    "My experience has prepared me well for the challenges of this role.",
    "I am excited about bringing my expertise to your organization.",
    "Your company values align closely with my professional philosophy.",
    "I am confident my track record makes me a strong candidate."
  ];

  const notes = [
    "Strong technical background with excellent communication",
    "Shows great potential for leadership roles",
    "Impressive portfolio demonstrating creativity",
    "Excellent cultural fit with strong work ethic",
    "Relevant industry experience and certifications",
    "Enthusiasm for continuous learning",
    "Strong analytical skills with attention to detail",
    "Excellent problem-solving abilities",
    "Experience working in agile environments",
    "Strong collaboration and team player mentality",
    "Impressive academic background",
    "Strong customer focus and service orientation",
    "Ability to work independently",
    "Strong presentation skills",
    "Experience with cutting-edge technologies",
    "Shows adaptability and flexibility",
    "Excellent time management skills",
    "Demonstrates innovation and creativity",
    "Strong business acumen",
    "Potential for rapid growth"
  ];

  let created = 0;
  let errors = 0;
  let existingCombinations = new Set();

  // Create unique candidate-job combinations to avoid duplicates
  const uniqueCombinations = [];

  // Generate combinations ensuring each candidate applies to different jobs
  for (let candidateIndex = 0; candidateIndex < candidateIds.length; candidateIndex++) {
    const candidateId = candidateIds[candidateIndex];

    // Each candidate applies to 3-4 different jobs
    const numApplications = 3 + Math.floor(Math.random() * 2); // 3 or 4 applications per candidate
    const jobIndices = [];

    // Select random job indices for this candidate
    while (jobIndices.length < numApplications && jobIndices.length < jobRequisitionIds.length) {
      const jobIndex = Math.floor(Math.random() * jobRequisitionIds.length);
      if (!jobIndices.includes(jobIndex)) {
        jobIndices.push(jobIndex);
      }
    }

    jobIndices.forEach(jobIndex => {
      const jobRequisitionId = jobRequisitionIds[jobIndex];
      const combination = `${candidateId}-${jobRequisitionId}`;
      if (!existingCombinations.has(combination)) {
        uniqueCombinations.push({ candidateId, jobRequisitionId });
        existingCombinations.add(combination);
      }
    });
  }

  console.log(`📝 Creating ${uniqueCombinations.length} unique applications...`);

  // Create applications for each unique combination
  for (let i = 0; i < uniqueCombinations.length; i++) {
    try {
      const { candidateId, jobRequisitionId } = uniqueCombinations[i];

      // Generate realistic application dates over the past 90 days
      const daysAgo = Math.floor(Math.random() * 90);
      const appliedDate = new Date();
      appliedDate.setDate(appliedDate.getDate() - daysAgo);

      // Create weighted distribution for statuses
      let status;
      const statusRand = Math.random();
      if (statusRand < 0.35) status = 'applied';
      else if (statusRand < 0.55) status = 'screening';
      else if (statusRand < 0.70) status = 'interviewed';
      else if (statusRand < 0.80) status = 'assessment';
      else if (statusRand < 0.85) status = 'offer';
      else if (statusRand < 0.90) status = 'hired';
      else if (statusRand < 0.96) status = 'rejected';
      else status = 'withdrawn';

      const applicationData = {
        candidateId: candidateId,
        jobRequisitionId: jobRequisitionId,
        status: status,
        appliedDate: appliedDate.toISOString().split('T')[0],
        source: applicationSources[Math.floor(Math.random() * applicationSources.length)],
        coverLetter: coverLetters[Math.floor(Math.random() * coverLetters.length)],
        resumeUrl: Math.random() > 0.2 ? `https://storage.example.com/resumes/resume-${Date.now()}-${i}.pdf` : null,
        notes: notes[Math.floor(Math.random() * notes.length)],
        score: (status === 'interviewed' || status === 'assessment' || status === 'offer' || status === 'hired')
          ? Math.floor(Math.random() * 5) + 1 : null,
        currentStage: status === 'applied' ? 'application' :
                     status === 'screening' ? 'phone-screen' :
                     status === 'interviewed' ? 'technical-interview' :
                     status === 'assessment' ? 'final-interview' :
                     status === 'offer' ? 'offer-negotiation' :
                     status === 'hired' ? 'background-check' :
                     'application',
        nextStage: status === 'applied' ? 'phone-screen' :
                  status === 'screening' ? 'technical-interview' :
                  status === 'interviewed' ? 'final-interview' :
                  status === 'assessment' ? 'offer-negotiation' :
                  status === 'offer' ? 'background-check' :
                  null,
        rejectionReason: status === 'rejected' ?
          ['Skills not matching', 'Experience insufficient', 'Cultural fit concerns', 'Salary mismatch', 'Position filled'][Math.floor(Math.random() * 5)] :
          null
      };

      const application = await Application.create(applicationData);
      if (application) {
        created++;
        console.log(`✅ Application ${created}: ${candidateId.substring(0, 8)}... -> Job ${jobRequisitionId.substring(0, 8)}... (${status})`);
      }
    } catch (error) {
      errors++;
      console.error(`❌ Error creating application ${i + 1}:`, error.message);
    }
  }

  console.log(`\n🎉 Additional Applications Added Successfully!`);
  console.log(`📊 Created: ${created}`);
  console.log(`❌ Errors: ${errors}`);
  console.log(`📝 Total Attempted: ${uniqueCombinations.length}`);

  console.log(`\n📈 Expected Status Distribution:`);
  console.log(`- Applied: ~35% (${Math.floor(created * 0.35)} applications)`);
  console.log(`- Screening: ~20% (${Math.floor(created * 0.20)} applications)`);
  console.log(`- Interviewed: ~15% (${Math.floor(created * 0.15)} applications)`);
  console.log(`- Assessment: ~10% (${Math.floor(created * 0.10)} applications)`);
  console.log(`- Offer: ~5% (${Math.floor(created * 0.05)} applications)`);
  console.log(`- Hired: ~5% (${Math.floor(created * 0.05)} applications)`);
  console.log(`- Rejected: ~6% (${Math.floor(created * 0.06)} applications)`);
  console.log(`- Withdrawn: ~4% (${Math.floor(created * 0.04)} applications)`);

  process.exit(0);
}

addMoreApplications().catch(error => {
  console.error('Script failed:', error);
  process.exit(1);
});