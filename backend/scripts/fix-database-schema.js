require('dotenv').config();
const mysql = require('mysql2/promise');

async function fixDatabaseSchema() {
  console.log('🔧 Fixing database schema issues...');

  try {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: process.env.DB_NAME || 'ats_db'
    });

    console.log('📊 Checking current schema...');

    // Fix auditLogs resource column size
    console.log('🔧 Fixing auditLogs.resource column...');
    await conn.execute('ALTER TABLE auditLogs MODIFY COLUMN resource VARCHAR(255)');
    console.log('✅ auditLogs.resource column fixed');

    // Fix auditLogs resourceId column size
    console.log('🔧 Fixing auditLogs.resourceId column...');
    await conn.execute('ALTER TABLE auditLogs MODIFY COLUMN resourceId VARCHAR(255)');
    console.log('✅ auditLogs.resourceId column fixed');

    // Fix applications status column size
    console.log('🔧 Fixing applications.status column...');
    await conn.execute('ALTER TABLE applications MODIFY COLUMN status VARCHAR(50)');
    console.log('✅ applications.status column fixed');

    // Fix applications source column size
    console.log('🔧 Fixing applications.source column...');
    await conn.execute('ALTER TABLE applications MODIFY COLUMN source VARCHAR(100)');
    console.log('✅ applications.source column fixed');

    await conn.end();
    console.log('🎉 Database schema fixes completed successfully!');

  } catch (error) {
    console.error('❌ Error fixing database schema:', error.message);
    process.exit(1);
  }
}

// Only run if called directly
if (require.main === module) {
  fixDatabaseSchema();
}

module.exports = fixDatabaseSchema;