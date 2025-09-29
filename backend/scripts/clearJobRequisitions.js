require('dotenv').config();
const database = require('../src/config/database');

async function clearJobRequisitions() {
  try {
    console.log('🗑️ Clearing all job requisitions...');

    // Get current count
    const currentRequisitions = await database.find('jobRequisitions');
    console.log(`Found ${currentRequisitions.length} job requisitions to clear`);

    if (currentRequisitions.length === 0) {
      console.log('ℹ️ No job requisitions to clear');
      return;
    }

    // Delete all job requisitions
    for (const req of currentRequisitions) {
      await database.delete('jobRequisitions', req.id);
      console.log(`✓ Deleted: ${req.jobTitle} (${req.id})`);
    }

    // Verify clearing
    const remainingRequisitions = await database.find('jobRequisitions');
    console.log(`✅ Clearing completed. Remaining requisitions: ${remainingRequisitions.length}`);

    if (remainingRequisitions.length === 0) {
      console.log('🎉 All job requisitions successfully cleared!');
      console.log('💡 You can now test the empty state in the frontend');
      console.log('💡 Run "npm run seed:job-requisitions" to add sample data back');
    }

  } catch (error) {
    console.error('❌ Error clearing job requisitions:', error);
    process.exit(1);
  } finally {
    await database.close();
    process.exit(0);
  }
}

// Run the clearing script
clearJobRequisitions();