/**
 * MySQL Migration Script: Add application_code to all existing applications
 * Format: APPL-001, APPL-002, APPL-003, etc.
 */

const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'ats_db'
};

function generateApplicationCode(index) {
  // Convert index to string and pad with zeros (minimum 3 digits)
  const paddedNumber = String(index).padStart(3, '0');
  return `APPL-${paddedNumber}`;
}

async function addApplicationCodeToExistingRecords() {
  let connection;

  try {
    console.log('📋 Starting MySQL application_code migration...\n');

    // Connect to database
    connection = await mysql.createConnection(dbConfig);
    console.log('✓ Connected to MySQL database\n');

    // Get all applications without application_code
    const [applications] = await connection.execute(
      'SELECT id, candidateId, jobRequisitionId, status FROM applications WHERE application_code IS NULL ORDER BY createdAt ASC, id ASC'
    );

    if (applications.length === 0) {
      console.log('⚠️  No applications found without application_code.');
      return;
    }

    console.log(`Found ${applications.length} applications without application_code`);

    // Get the highest existing application_code number
    const [maxCode] = await connection.execute(
      'SELECT MAX(CAST(SUBSTRING(application_code, 6) AS UNSIGNED)) as maxNum FROM applications WHERE application_code IS NOT NULL'
    );

    let startNumber = (maxCode[0]?.maxNum || 0) + 1;
    console.log(`Starting from APPL-${String(startNumber).padStart(3, '0')}\n`);

    // Update each application
    let updatedCount = 0;
    let errorCount = 0;

    for (let i = 0; i < applications.length; i++) {
      const application = applications[i];
      const applicationCode = generateApplicationCode(startNumber + i);

      try {
        await connection.execute(
          'UPDATE applications SET application_code = ? WHERE id = ?',
          [applicationCode, application.id]
        );

        updatedCount++;
        console.log(`✓ Added ${applicationCode} to application ${application.id.slice(-8)} (Status: ${application.status})`);
      } catch (error) {
        errorCount++;
        console.error(`✗ Failed to add code for application ${application.id}: ${error.message}`);
      }
    }

    // Verify total applications with codes
    const [totalWithCode] = await connection.execute(
      'SELECT COUNT(*) as count FROM applications WHERE application_code IS NOT NULL'
    );

    console.log('\n✅ Migration completed!');
    console.log(`   Updated: ${updatedCount} applications`);
    console.log(`   Errors: ${errorCount}`);
    console.log(`   Total applications with codes: ${totalWithCode[0].count}\n`);

  } catch (error) {
    console.error('❌ Error during migration:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('✓ Database connection closed');
    }
  }
}

// Run migration
addApplicationCodeToExistingRecords();