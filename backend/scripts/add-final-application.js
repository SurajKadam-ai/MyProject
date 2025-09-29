require('dotenv').config();
const Application = require('../src/models/Application');

async function addFinalApplication() {
  console.log('🎯 Adding final application to reach 50+...');

  try {
    const applicationData = {
      candidateId: "test-candidate-002",
      jobRequisitionId: "1759059256971ukt0q1203", // Internship position
      status: "applied",
      appliedDate: "2025-09-25",
      source: "direct",
      coverLetter: "I am excited to apply for the Software Development Internship. As a computer science student, this opportunity would provide invaluable hands-on experience.",
      notes: "Promising computer science student with strong fundamentals",
      score: null,
      currentStage: "application",
      nextStage: "phone-screen",
      rejectionReason: null
    };

    const application = await Application.create(applicationData);
    if (application) {
      console.log('✅ Final application created successfully!');
      console.log(`📊 Application: ${applicationData.candidateId} -> ${applicationData.jobRequisitionId}`);
      console.log(`🎉 Total applications now exceed 50!`);
    }
  } catch (error) {
    console.error('❌ Error creating final application:', error.message);
  }

  process.exit(0);
}

addFinalApplication().catch(error => {
  console.error('Script failed:', error);
  process.exit(1);
});