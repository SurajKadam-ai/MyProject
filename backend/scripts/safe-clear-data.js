const mysql = require('mysql2/promise');
const readline = require('readline');

async function safeClearData() {
  console.log('⚠️  DATABASE MAINTENANCE SCRIPT');
  console.log('🔐 This script will clear data with safety checks');

  // Create readline interface for user input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  // Function to ask for confirmation
  const askConfirmation = (question) => {
    return new Promise((resolve) => {
      rl.question(question, (answer) => {
        resolve(answer.toLowerCase());
      });
    });
  };

  try {
    // First confirmation
    const confirm1 = await askConfirmation('\n❓ Are you sure you want to proceed? This will DELETE data! (yes/no): ');
    if (confirm1 !== 'yes') {
      console.log('✅ Operation cancelled. No data was deleted.');
      rl.close();
      return;
    }

    // Second confirmation with typing requirement
    const confirm2 = await askConfirmation('\n❓ Type "DELETE ALL DATA" (exactly) to confirm: ');
    if (confirm2 !== 'delete all data') {
      console.log('✅ Operation cancelled. Incorrect confirmation phrase.');
      rl.close();
      return;
    }

    console.log('\n🔗 Connecting to database...');
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: process.env.DB_NAME || 'ats_db'
    });

    // Check if we have data before clearing
    const [results] = await conn.execute(`
      SELECT
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM candidates) as candidates,
        (SELECT COUNT(*) FROM jobRequisitions) as jobRequisitions,
        (SELECT COUNT(*) FROM applications) as applications,
        (SELECT COUNT(*) FROM interviews) as interviews,
        (SELECT COUNT(*) FROM auditLogs) as auditLogs
    `);

    const counts = results[0];
    console.log('\n📊 Current data counts:');
    console.log(`   Users: ${counts.users}`);
    console.log(`   Candidates: ${counts.candidates}`);
    console.log(`   Job Requisitions: ${counts.jobRequisitions}`);
    console.log(`   Applications: ${counts.applications}`);
    console.log(`   Interviews: ${counts.interviews}`);
    console.log(`   Audit Logs: ${counts.auditLogs}`);

    const finalConfirm = await askConfirmation('\n❓ Proceed with deletion? (yes/no): ');
    if (finalConfirm !== 'yes') {
      console.log('✅ Operation cancelled. No data was deleted.');
      await conn.end();
      rl.close();
      return;
    }

    console.log('\n🧹 Starting safe data clearing...');

    // Disable foreign key checks
    await conn.execute('SET FOREIGN_KEY_CHECKS = 0');

    // Clear tables in reverse dependency order
    const tables = ['auditLogs', 'interviews', 'applications', 'candidates', 'jobRequisitions', 'users'];

    for (const table of tables) {
      await conn.execute(`DELETE FROM ${table}`);
      console.log(`✅ Cleared ${table}`);
    }

    // Re-enable foreign key checks
    await conn.execute('SET FOREIGN_KEY_CHECKS = 1');

    await conn.end();
    console.log('\n🎉 Database cleared successfully!');
    console.log('💡 You may want to run the seed script to add initial data.');

  } catch (error) {
    console.error('❌ Error clearing database:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Only run if called directly
if (require.main === module) {
  safeClearData();
}

module.exports = safeClearData;