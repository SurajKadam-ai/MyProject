const db = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     AuditLog:
 *       type: object
 *       required:
 *         - action
 *         - entityType
 *         - entityId
 *         - userId
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated unique identifier
 *         action:
 *           type: string
 *           enum: [create, update, delete, view, login, logout, export, import]
 *           description: Action performed
 *         entityType:
 *           type: string
 *           enum: [user, job, candidate, application, interview, report]
 *           description: Type of entity affected
 *         entityId:
 *           type: string
 *           description: ID of the affected entity
 *         userId:
 *           type: string
 *           description: ID of user who performed the action
 *         changes:
 *           type: object
 *           description: Details of what changed (for updates)
 *         metadata:
 *           type: object
 *           properties:
 *             ipAddress:
 *               type: string
 *             userAgent:
 *               type: string
 *             timestamp:
 *               type: string
 *               format: date-time
 *         reason:
 *           type: string
 *           description: Reason for the action (optional)
 *         createdAt:
 *           type: string
 *           format: date-time
 */

class AuditLog {
  static async create(logData) {
    const log = {
      action: logData.action,
      resource: logData.entityType || logData.resource,
      resourceId: logData.entityId || logData.resourceId,
      userId: logData.userId,
      details: JSON.stringify({
        changes: logData.changes || null,
        reason: logData.reason || null,
        ...logData.metadata
      }),
      ipAddress: logData.ipAddress || null,
      userAgent: logData.userAgent || null
    };

    return await db.create('auditLogs', log);
  }

  static async findById(id) {
    return await db.findById('auditLogs', id);
  }

  static async findAll(filters = {}) {
    return await db.find('auditLogs', filters);
  }

  static async findByUser(userId) {
    return await db.find('auditLogs', { userId });
  }

  static async findByEntity(entityType, entityId) {
    return await db.find('auditLogs', { resource: entityType, resourceId: entityId });
  }

  static async findByAction(action) {
    return await db.find('auditLogs', { action });
  }

  static async findByDateRange(startDate, endDate) {
    const allLogs = db.find('auditLogs');
    return allLogs.filter(log => {
      const logDate = new Date(log.createdAt);
      return logDate >= new Date(startDate) && logDate <= new Date(endDate);
    });
  }

  static async logUserAction(userId, action, entityType, entityId, changes = null, metadata = {}) {
    return this.create({
      action,
      entityType,
      entityId,
      userId,
      changes,
      metadata
    });
  }

  static async logSystemAction(action, entityType, entityId, reason = null) {
    return this.create({
      action,
      entityType,
      entityId,
      userId: 'system',
      reason,
      metadata: {
        source: 'system'
      }
    });
  }

  static async getAuditTrail(entityType, entityId) {
    const logs = await this.findByEntity(entityType, entityId);
    return logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  static async getUserActivity(userId, limit = 50) {
    const logs = await this.findByUser(userId);
    return logs
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  static async getActivityStats(startDate, endDate) {
    const logs = await this.findByDateRange(startDate, endDate);

    const stats = {
      total: logs.length,
      byAction: {},
      byUser: {},
      byEntityType: {},
      timeline: {}
    };

    logs.forEach(log => {
      stats.byAction[log.action] = (stats.byAction[log.action] || 0) + 1;
      stats.byUser[log.userId] = (stats.byUser[log.userId] || 0) + 1;
      stats.byEntityType[log.entityType] = (stats.byEntityType[log.entityType] || 0) + 1;

      const date = log.createdAt.split('T')[0];
      stats.timeline[date] = (stats.timeline[date] || 0) + 1;
    });

    return stats;
  }

  static async cleanup(daysToKeep = 365) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const allLogs = db.find('auditLogs');
    const logsToKeep = allLogs.filter(log =>
      new Date(log.createdAt) > cutoffDate
    );

    const data = db.readData();
    data.auditLogs = logsToKeep;
    return await db.writeData(data);
  }
}

module.exports = AuditLog;