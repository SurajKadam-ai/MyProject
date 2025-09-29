const mysql = require('mysql2/promise');

class MySQLDatabase {
  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: process.env.DB_NAME || 'ats_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    this.ensureDatabase();
  }

  async ensureDatabase() {
    try {
      // Create tables if they don't exist
      await this.createTables();
      console.log('Database tables initialized successfully');
    } catch (error) {
      console.error('Error initializing database:', error);
    }
  }

  async createTables() {
    const connection = await this.pool.getConnection();

    try {
      // Disable foreign key checks temporarily
      await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

      // Users table
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(50) PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          firstName VARCHAR(100) NOT NULL,
          lastName VARCHAR(100) NOT NULL,
          role ENUM('admin', 'hr_manager', 'recruiter', 'interviewer', 'hiring_manager') NOT NULL,
          department VARCHAR(100),
          isActive BOOLEAN DEFAULT true,
          lastLogin DATETIME,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);

      // Job Requisitions table - using CREATE TABLE IF NOT EXISTS to preserve data

      // Job Requisitions table with basic constraints only
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS jobRequisitions (
          id VARCHAR(50) PRIMARY KEY,
          jobTitle VARCHAR(100) NOT NULL,
          requisitionDate DATE NOT NULL,
          requisitionStatus ENUM('Draft', 'Pending Approval', 'Approved', 'Rejected', 'On Hold', 'Cancelled') DEFAULT 'Draft',
          department VARCHAR(100) NOT NULL,
          requisitionOwner VARCHAR(50) NOT NULL,
          jobType ENUM('Full-time', 'Part-time', 'Hourly') NOT NULL,
          employmentCategory ENUM('Employee', 'Contract', 'Internship') NOT NULL,
          location ENUM('USA', 'India') NOT NULL,
          numberOfPositions INT NOT NULL,
          salaryMin DECIMAL(10,2) NULL,
          salaryMax DECIMAL(10,2) NULL,
          jobDescription TEXT NOT NULL,
          requiredSkills TEXT NOT NULL,
          experienceRequired INT NOT NULL,
          expectedJoiningDate DATE NULL,
          priority ENUM('High', 'Medium', 'Low') NOT NULL DEFAULT 'Medium',
          comments TEXT NULL,
          projectClientName VARCHAR(20) NULL,
          recommendedInterviewPanel VARCHAR(30) NULL,
          recruiterAssigned VARCHAR(50) NULL,
          attachments JSON NULL,
          candidatesMapped INT DEFAULT 0,
          lastUpdatedDate DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          createdBy VARCHAR(50) NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (requisitionOwner) REFERENCES users(id),
          FOREIGN KEY (recruiterAssigned) REFERENCES users(id),
          FOREIGN KEY (createdBy) REFERENCES users(id)
        )
      `);

      // Candidates table - using CREATE TABLE IF NOT EXISTS to preserve data

      // Candidates table with comprehensive schema
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS candidates (
          id VARCHAR(50) PRIMARY KEY,

          -- Basic Information (Mandatory: firstName, lastName, email, phone, currentLocation)
          firstName VARCHAR(50) NOT NULL,
          lastName VARCHAR(50) NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          phone VARCHAR(15) NOT NULL,

          -- Optional Personal Information
          dateOfBirth DATE NULL,
          gender ENUM('Male', 'Female', 'Non-Binary', 'Prefer Not to Say') NULL,
          nationality VARCHAR(100) NULL,

          -- Location Information
          currentLocation VARCHAR(100) NOT NULL,
          preferredLocation VARCHAR(100) NULL,

          -- Professional Information
          totalExperience INT NOT NULL DEFAULT 0,
          highestQualification ENUM('High School', 'Associate Degree', 'Bachelor\\'s Degree', 'Master\\'s Degree', 'PhD', 'Professional Certification', 'Other') NULL,

          -- Skills (Mandatory)
          primarySkills TEXT NOT NULL,
          otherSkills TEXT NOT NULL,

          -- Job Preferences
          preferredJobType ENUM('Full-time', 'Part-time', 'Hourly', 'Contract', 'Internship') NULL,
          expectedSalary DECIMAL(12,2) NULL,
          currentSalary DECIMAL(12,2) NULL,
          noticePeriod ENUM('Immediate', '15 Days', '30 Days', '45 Days', '60 Days', '90 Days', 'Others') NULL,

          -- Application Details (Mandatory: source, status)
          source ENUM('Referral', 'Career Site', 'Job Board', 'Social Media', 'Campus', 'Agency', 'Other') NOT NULL,
          status ENUM('New', 'In Progress', 'Interview Scheduled', 'On Hold', 'Offered', 'Rejected', 'Hired') NOT NULL DEFAULT 'New',

          -- Documents (resumeUrl can be NULL for drafts)
          resumeUrl VARCHAR(500) NULL,
          documents JSON NULL,

          -- Additional Information
          recruiterNotes TEXT NULL,

          -- Legacy fields for backward compatibility
          location VARCHAR(255) NULL,
          linkedinUrl VARCHAR(500) NULL,
          portfolioUrl VARCHAR(500) NULL,
          skills JSON NULL,
          experience INT NULL,
          education JSON NULL,
          notes TEXT NULL,

          -- Audit fields
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);

      // Applications table
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS applications (
          id VARCHAR(50) PRIMARY KEY,
          candidateId VARCHAR(50) NOT NULL,
          jobRequisitionId VARCHAR(50) NOT NULL,
          status ENUM('applied', 'screening', 'interviewing', 'offer', 'hired', 'rejected', 'withdrawn') DEFAULT 'applied',
          appliedDate DATE NOT NULL,
          source VARCHAR(100),
          coverLetter TEXT,
          resumeUrl VARCHAR(500),
          notes TEXT,
          score INT,
          feedback JSON,
          currentStage VARCHAR(100),
          nextStage VARCHAR(100),
          rejectionReason VARCHAR(255),
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (candidateId) REFERENCES candidates(id),
          FOREIGN KEY (jobRequisitionId) REFERENCES jobRequisitions(id),
          UNIQUE KEY unique_application (candidateId, jobRequisitionId)
        )
      `);

      // Interviews table
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS interviews (
          id VARCHAR(50) PRIMARY KEY,
          applicationId VARCHAR(50) NOT NULL,
          interviewerId VARCHAR(50) NOT NULL,
          scheduledDate DATETIME NOT NULL,
          duration INT DEFAULT 60,
          type ENUM('phone', 'video', 'in-person', 'technical', 'panel') NOT NULL,
          status ENUM('scheduled', 'completed', 'cancelled', 'no-show') DEFAULT 'scheduled',
          location VARCHAR(255),
          meetingLink VARCHAR(500),
          agenda TEXT,
          feedback TEXT,
          rating INT CHECK (rating >= 1 AND rating <= 5),
          recommendation ENUM('strong-hire', 'hire', 'no-hire', 'strong-no-hire'),
          notes TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (applicationId) REFERENCES applications(id),
          FOREIGN KEY (interviewerId) REFERENCES users(id)
        )
      `);

      // Audit Logs table
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS auditLogs (
          id VARCHAR(50) PRIMARY KEY,
          userId VARCHAR(50) NOT NULL,
          action VARCHAR(100) NOT NULL,
          resource VARCHAR(100) NOT NULL,
          resourceId VARCHAR(255),
          details JSON,
          ipAddress VARCHAR(45),
          userAgent TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users(id)
        )
      `);

      // Re-enable foreign key checks
      await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

      console.log('All tables created successfully');
    } finally {
      connection.release();
    }
  }

  async find(table, query = {}, options = {}) {
    const connection = await this.pool.getConnection();

    try {
      let sql = `SELECT * FROM ${table}`;
      const params = [];

      if (Object.keys(query).length > 0) {
        const whereClause = this.buildWhereClause(query, params);
        sql += ` WHERE ${whereClause}`;
      }

      if (options.orderBy) {
        sql += ` ORDER BY ${options.orderBy}`;
        if (options.order) {
          sql += ` ${options.order}`;
        }
      }

      if (options.limit) {
        sql += ` LIMIT ${options.limit}`;
        if (options.offset) {
          sql += ` OFFSET ${options.offset}`;
        }
      }

      const [rows] = await connection.execute(sql, params);
      return rows;
    } finally {
      connection.release();
    }
  }

  async findOne(table, query) {
    const results = await this.find(table, query, { limit: 1 });
    return results.length > 0 ? results[0] : null;
  }

  async findById(table, id) {
    return this.findOne(table, { id });
  }

  async create(table, item) {
    const connection = await this.pool.getConnection();

    try {
      const newItem = {
        ...item,
        id: this.generateId(),
        createdAt: new Date()
      };

      // Only add updatedAt for tables that have it
      if (table !== 'auditLogs') {
        newItem.updatedAt = new Date();
      }

      // Filter out undefined values
      const filteredItem = {};
      for (const [key, value] of Object.entries(newItem)) {
        if (value !== undefined) {
          filteredItem[key] = value;
        }
      }

      const columns = Object.keys(filteredItem);
      const placeholders = columns.map(() => '?').join(', ');
      const values = columns.map(col => filteredItem[col]);

      const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`;

      await connection.execute(sql, values);
      return filteredItem;
    } finally {
      connection.release();
    }
  }

  async update(table, id, updates) {
    const connection = await this.pool.getConnection();

    try {
      const updateData = {
        ...updates,
        updatedAt: new Date()
      };

      const columns = Object.keys(updateData);
      const setClause = columns.map(col => `${col} = ?`).join(', ');
      const values = [...columns.map(col => updateData[col]), id];

      const sql = `UPDATE ${table} SET ${setClause} WHERE id = ?`;

      const [result] = await connection.execute(sql, values);

      if (result.affectedRows > 0) {
        return this.findById(table, id);
      }
      return null;
    } finally {
      connection.release();
    }
  }

  async delete(table, id) {
    const connection = await this.pool.getConnection();

    try {
      const sql = `DELETE FROM ${table} WHERE id = ?`;
      const [result] = await connection.execute(sql, [id]);
      return result.affectedRows > 0;
    } finally {
      connection.release();
    }
  }

  buildWhereClause(query, params) {
    const conditions = [];

    for (const [key, value] of Object.entries(query)) {
      if (typeof value === 'object' && value !== null) {
        if (value.$regex) {
          conditions.push(`${key} REGEXP ?`);
          params.push(value.$regex);
        } else if (value.$in) {
          const placeholders = value.$in.map(() => '?').join(', ');
          conditions.push(`${key} IN (${placeholders})`);
          params.push(...value.$in);
        } else if (value.$gte !== undefined) {
          conditions.push(`${key} >= ?`);
          params.push(value.$gte);
        } else if (value.$lte !== undefined) {
          conditions.push(`${key} <= ?`);
          params.push(value.$lte);
        }
      } else {
        conditions.push(`${key} = ?`);
        params.push(value);
      }
    }

    return conditions.join(' AND ');
  }

  generateId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  async close() {
    await this.pool.end();
  }
}

module.exports = new MySQLDatabase();