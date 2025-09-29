/**
 * MySQL Migration Script: Add candidate_code to all existing candidates
 * Format: CAND-001, CAND-002, CAND-003, etc.
 */

const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'ats_db'
};

function generateCandidateCode(index) {
  // Convert index to string and pad with zeros (minimum 3 digits)
  const paddedNumber = String(index).padStart(3, '0');
  return `CAND-${paddedNumber}`;
}

async function addCandidateCodeToExistingRecords() {
  let connection;

  try {
    console.log('📋 Starting MySQL candidate_code migration...\n');

    // Connect to database
    connection = await mysql.createConnection(dbConfig);
    console.log('✓ Connected to MySQL database\n');

    // Get all candidates without candidate_code
    const [candidates] = await connection.execute(
      'SELECT id, firstName, lastName FROM candidates WHERE candidate_code IS NULL ORDER BY createdAt ASC, id ASC'
    );

    if (candidates.length === 0) {
      console.log('⚠️  No candidates found without candidate_code.');
      return;
    }

    console.log(`Found ${candidates.length} candidates without candidate_code`);

    // Get the highest existing candidate_code number
    const [maxCode] = await connection.execute(
      'SELECT MAX(CAST(SUBSTRING(candidate_code, 6) AS UNSIGNED)) as maxNum FROM candidates WHERE candidate_code IS NOT NULL'
    );

    let startNumber = (maxCode[0]?.maxNum || 0) + 1;
    console.log(`Starting from CAND-${String(startNumber).padStart(3, '0')}\n`);

    // Update each candidate
    let updatedCount = 0;
    let errorCount = 0;

    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];
      const candidateCode = generateCandidateCode(startNumber + i);

      try {
        await connection.execute(
          'UPDATE candidates SET candidate_code = ? WHERE id = ?',
          [candidateCode, candidate.id]
        );

        updatedCount++;
        console.log(`✓ Added ${candidateCode} to ${candidate.firstName} ${candidate.lastName}`);
      } catch (error) {
        errorCount++;
        console.error(`✗ Failed to add code for ${candidate.firstName} ${candidate.lastName}: ${error.message}`);
      }
    }

    // Verify total candidates with codes
    const [totalWithCode] = await connection.execute(
      'SELECT COUNT(*) as count FROM candidates WHERE candidate_code IS NOT NULL'
    );

    console.log('\n✅ Migration completed!');
    console.log(`   Updated: ${updatedCount} candidates`);
    console.log(`   Errors: ${errorCount}`);
    console.log(`   Total candidates with codes: ${totalWithCode[0].count}\n`);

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
addCandidateCodeToExistingRecords();