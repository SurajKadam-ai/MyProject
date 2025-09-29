/**
 * Migration Script: Add candidate_code to all existing candidates
 * Format: CAND-001, CAND-002, CAND-003, etc.
 */

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../database/db.json');

function generateCandidateCode(index) {
  // Convert index to string and pad with zeros (minimum 3 digits)
  const paddedNumber = String(index).padStart(3, '0');
  return `CAND-${paddedNumber}`;
}

async function addCandidateCodeToExistingRecords() {
  try {
    console.log('📋 Starting candidate_code migration...\n');

    // Read current database
    const dbData = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));

    if (!dbData.candidates || dbData.candidates.length === 0) {
      console.log('⚠️  No candidates found in database.');
      return;
    }

    console.log(`Found ${dbData.candidates.length} candidates`);

    // Add candidate_code to each candidate
    let updatedCount = 0;
    let skippedCount = 0;

    dbData.candidates.forEach((candidate, index) => {
      if (!candidate.candidate_code) {
        // Generate code based on array index + 1 (so first candidate is CAND-001)
        candidate.candidate_code = generateCandidateCode(index + 1);
        updatedCount++;
        console.log(`✓ Added ${candidate.candidate_code} to ${candidate.firstName} ${candidate.lastName}`);
      } else {
        skippedCount++;
        console.log(`⊘ Skipped ${candidate.firstName} ${candidate.lastName} (already has ${candidate.candidate_code})`);
      }
    });

    // Write updated data back to database
    fs.writeFileSync(DB_PATH, JSON.stringify(dbData, null, 2), 'utf8');

    console.log('\n✅ Migration completed successfully!');
    console.log(`   Updated: ${updatedCount} candidates`);
    console.log(`   Skipped: ${skippedCount} candidates`);
    console.log(`   Total: ${dbData.candidates.length} candidates\n`);

  } catch (error) {
    console.error('❌ Error during migration:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run migration
addCandidateCodeToExistingRecords();