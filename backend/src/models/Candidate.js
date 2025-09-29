const db = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Candidate:
 *       type: object
 *       required:
 *         - firstName
 *         - lastName
 *         - email
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated unique identifier
 *         candidate_code:
 *           type: string
 *           description: Human-readable candidate code (e.g., CAND-001)
 *         firstName:
 *           type: string
 *           description: Candidate's first name
 *         lastName:
 *           type: string
 *           description: Candidate's last name
 *         email:
 *           type: string
 *           format: email
 *           description: Candidate's email address
 *         phone:
 *           type: string
 *           description: Candidate's phone number
 *         address:
 *           type: object
 *           properties:
 *             street:
 *               type: string
 *             city:
 *               type: string
 *             state:
 *               type: string
 *             zipCode:
 *               type: string
 *             country:
 *               type: string
 *         resumeUrl:
 *           type: string
 *           description: URL to candidate's resume
 *         portfolioUrl:
 *           type: string
 *           description: URL to candidate's portfolio
 *         linkedinUrl:
 *           type: string
 *           description: LinkedIn profile URL
 *         skills:
 *           type: array
 *           items:
 *             type: string
 *           description: Candidate's skills
 *         experience:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               company:
 *                 type: string
 *               position:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               description:
 *                 type: string
 *               isCurrent:
 *                 type: boolean
 *         education:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               institution:
 *                 type: string
 *               degree:
 *                 type: string
 *               fieldOfStudy:
 *                 type: string
 *               graduationDate:
 *                 type: string
 *                 format: date
 *               gpa:
 *                 type: number
 *         source:
 *           type: string
 *           enum: [website, referral, linkedin, job-board, recruiter, other]
 *           default: website
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           description: Custom tags for candidate
 *         notes:
 *           type: string
 *           description: Internal notes about candidate
 *         status:
 *           type: string
 *           enum: [active, inactive, blacklisted]
 *           default: active
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

class Candidate {
  /**
   * Generate next candidate code in format CAND-XXX
   */
  static async generateCandidateCode() {
    const allCandidates = await db.find('candidates');

    // Find the highest existing candidate number
    let maxNumber = 0;
    allCandidates.forEach(candidate => {
      if (candidate.candidate_code) {
        const match = candidate.candidate_code.match(/CAND-(\d+)/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNumber) {
            maxNumber = num;
          }
        }
      }
    });

    // Generate next code
    const nextNumber = maxNumber + 1;
    const paddedNumber = String(nextNumber).padStart(3, '0');
    return `CAND-${paddedNumber}`;
  }

  static async create(candidateData) {
    console.log('Creating candidate with data:', {
      firstName: candidateData.firstName,
      lastName: candidateData.lastName,
      email: candidateData.email,
      status: candidateData.status,
      source: candidateData.source
    });

    // Build candidate object matching the existing database structure
    const candidate = {};

    // Generate candidate_code automatically
    candidate.candidate_code = await this.generateCandidateCode();
    console.log('Generated candidate_code:', candidate.candidate_code);

    // Required fields (matching existing database structure)
    if (candidateData.firstName) candidate.firstName = candidateData.firstName;
    if (candidateData.lastName) candidate.lastName = candidateData.lastName;
    if (candidateData.email) candidate.email = candidateData.email;
    if (candidateData.phone) candidate.phone = candidateData.phone;
    if (candidateData.source) candidate.source = candidateData.source;

    // Location field (existing database uses 'location', not 'currentLocation')
    if (candidateData.currentLocation) {
      candidate.location = candidateData.currentLocation;
    } else if (candidateData.location) {
      candidate.location = candidateData.location;
    }

    // Skills field (existing database uses 'skills' as JSON array)
    if (candidateData.primarySkills) {
      const skillsArray = candidateData.primarySkills.split(',').map(s => s.trim());
      if (candidateData.otherSkills) {
        skillsArray.push(...candidateData.otherSkills.split(',').map(s => s.trim()));
      }
      candidate.skills = JSON.stringify(skillsArray);
    } else if (candidateData.skills) {
      candidate.skills = Array.isArray(candidateData.skills) ? JSON.stringify(candidateData.skills) : candidateData.skills;
    }

    // Experience field (existing database uses 'experience', not 'totalExperience')
    if (candidateData.totalExperience !== undefined && candidateData.totalExperience !== null) {
      candidate.experience = candidateData.totalExperience;
    } else if (candidateData.experience !== undefined && candidateData.experience !== null) {
      candidate.experience = candidateData.experience;
    } else {
      candidate.experience = 0;
    }

    // Set status with default fallback (lowercase to match existing data)
    candidate.status = candidateData.status && candidateData.status.trim() !== '' ? candidateData.status.toLowerCase() : 'new';

    // Optional fields that exist in the database
    if (candidateData.expectedSalary) candidate.expectedSalary = candidateData.expectedSalary;
    if (candidateData.noticePeriod) candidate.noticePeriod = candidateData.noticePeriod;
    if (candidateData.resumeUrl) candidate.resumeUrl = candidateData.resumeUrl;
    if (candidateData.linkedinUrl) candidate.linkedinUrl = candidateData.linkedinUrl;
    if (candidateData.portfolioUrl) candidate.portfolioUrl = candidateData.portfolioUrl;
    if (candidateData.education) candidate.education = Array.isArray(candidateData.education) ? JSON.stringify(candidateData.education) : candidateData.education;
    if (candidateData.notes || candidateData.recruiterNotes) candidate.notes = candidateData.notes || candidateData.recruiterNotes || '';

    return await db.create('candidates', candidate);
  }

  static async findById(id) {
    return await db.findById('candidates', id);
  }

  static async findByEmail(email) {
    return await db.findOne('candidates', { email });
  }

  static async validateAge(dateOfBirth) {
    if (!dateOfBirth) return true; // Optional field

    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age >= 18;
  }

  static async checkEmailUniqueness(email, excludeId = null) {
    const existing = await this.findByEmail(email);
    if (!existing) return true;
    if (excludeId && existing.id === excludeId) return true;
    return false;
  }

  static async findAll(filters = {}) {
    return await db.find('candidates', filters);
  }

  static async update(id, updates) {
    // Handle legacy field mapping for updates
    const updateData = { ...updates };

    if (updates.currentLocation) {
      updateData.location = updates.currentLocation;
    }

    if (updates.primarySkills) {
      updateData.skills = JSON.stringify(updates.primarySkills.split(',').map(s => s.trim()));
    }

    if (updates.totalExperience !== undefined) {
      updateData.experience = updates.totalExperience;
    }

    if (updates.recruiterNotes) {
      updateData.notes = updates.recruiterNotes;
    }

    return await db.update('candidates', id, updateData);
  }

  static async delete(id) {
    return await db.delete('candidates', id);
  }

  static async search(searchTerm) {
    const allCandidates = await db.find('candidates');
    if (!searchTerm) return allCandidates;

    const term = searchTerm.toLowerCase();
    return allCandidates.filter(candidate => {
      const fullName = `${candidate.firstName} ${candidate.lastName}`.toLowerCase();
      const email = (candidate.email || '').toLowerCase();

      // Handle both string and array formats for skills
      let skillsText = '';
      if (candidate.primarySkills) {
        skillsText += candidate.primarySkills.toLowerCase();
      }
      if (candidate.otherSkills) {
        skillsText += ' ' + candidate.otherSkills.toLowerCase();
      }
      if (candidate.skills && typeof candidate.skills === 'string') {
        try {
          const skillsArray = JSON.parse(candidate.skills);
          if (Array.isArray(skillsArray)) {
            skillsText += ' ' + skillsArray.join(' ').toLowerCase();
          }
        } catch (e) {
          skillsText += ' ' + candidate.skills.toLowerCase();
        }
      } else if (Array.isArray(candidate.skills)) {
        skillsText += ' ' + candidate.skills.join(' ').toLowerCase();
      }

      return fullName.includes(term) ||
             email.includes(term) ||
             skillsText.includes(term) ||
             (candidate.currentLocation && candidate.currentLocation.toLowerCase().includes(term)) ||
             (candidate.phone && candidate.phone.includes(term));
    });
  }

  static async findBySkills(skills) {
    const allCandidates = await db.find('candidates');
    return allCandidates.filter(candidate => {
      // Handle both string and array formats for skills
      let candidateSkills = [];

      if (candidate.primarySkills) {
        candidateSkills.push(...candidate.primarySkills.split(',').map(s => s.trim()));
      }
      if (candidate.otherSkills) {
        candidateSkills.push(...candidate.otherSkills.split(',').map(s => s.trim()));
      }
      if (candidate.skills && typeof candidate.skills === 'string') {
        try {
          const skillsArray = JSON.parse(candidate.skills);
          if (Array.isArray(skillsArray)) {
            candidateSkills.push(...skillsArray);
          }
        } catch (e) {
          candidateSkills.push(...candidate.skills.split(',').map(s => s.trim()));
        }
      } else if (Array.isArray(candidate.skills)) {
        candidateSkills.push(...candidate.skills);
      }

      return skills.some(skill =>
        candidateSkills.some(candidateSkill =>
          candidateSkill.toLowerCase().includes(skill.toLowerCase())
        )
      );
    });
  }

  static async addTag(id, tag) {
    const candidate = await this.findById(id);
    if (!candidate) return null;

    const tags = candidate.tags || [];
    if (!tags.includes(tag)) {
      tags.push(tag);
      return await db.update('candidates', id, { tags });
    }
    return candidate;
  }

  static async removeTag(id, tag) {
    const candidate = await this.findById(id);
    if (!candidate) return null;

    const tags = (candidate.tags || []).filter(t => t !== tag);
    return await db.update('candidates', id, { tags });
  }
}

module.exports = Candidate;