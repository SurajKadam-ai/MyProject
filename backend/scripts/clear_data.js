const mysql = require('mysql2/promise');

async function clearData() {
  // SAFETY GUARD: Require explicit confirmation to prevent accidental data loss
  console.log('⚠️  DANGER: This script will DELETE ALL DATA from the database!');
  console.log('🛑 EXECUTION BLOCKED: This script has been disabled to prevent accidental data loss.');
  console.log('💡 If you really need to clear data:');
  console.log('   1. Edit this script and remove the safety guard');
  console.log('   2. Or use the safe-test-data-reset script instead');
  console.log('   3. Or manually run specific DELETE commands');

  process.exit(0); // Exit without doing anything destructive

  // ORIGINAL DANGEROUS CODE IS COMMENTED OUT BELOW
  /*
  console.log('🧹 Clearing database...');

  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'root',
      database: 'ats_db'
    });

    // Disable foreign key checks
    await conn.execute('SET FOREIGN_KEY_CHECKS = 0');

    // Clear tables in order to avoid foreign key constraints
    const tables = ['auditLogs', 'interviews', 'applications', 'candidates', 'jobRequisitions', 'users'];

    for (const table of tables) {
      await conn.execute(`DELETE FROM ${table}`);
      console.log(`✅ Cleared ${table}`);
    }

    // Re-enable foreign key checks
    await conn.execute('SET FOREIGN_KEY_CHECKS = 1');

    await conn.end();
    console.log('🧹 All tables cleared successfully');

  } catch (error) {
    console.error('❌ Error clearing database:', error.message);
    process.exit(1);
  }
  */
}

clearData();