const express = require('express');
const AuditLog = require('../models/AuditLog');
const { auth, authorize } = require('../middleware/auth');
const { paginationValidation } = require('../middleware/validation');

const router = express.Router();

/**
 * @swagger
 * /audit/logs:
 *   get:
 *     summary: Get audit logs
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
 */
router.get('/logs', auth, authorize('admin', 'hr_manager'), paginationValidation, async (req, res) => {
  try {
    const { userId, action, entityType, startDate, endDate, page = 1, limit = 50 } = req.query;
    let logs;

    if (startDate && endDate) {
      logs = await AuditLog.findByDateRange(startDate, endDate);
    } else if (userId) {
      logs = await AuditLog.findByUser(userId);
    } else if (action) {
      logs = await AuditLog.findByAction(action);
    } else {
      logs = await AuditLog.findAll();
    }

    if (entityType) {
      logs = logs.filter(log => log.entityType === entityType);
    }

    logs = logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedLogs = logs.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        logs: paginatedLogs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: logs.length,
          pages: Math.ceil(logs.length / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /audit/trail/{entityType}/{entityId}:
 *   get:
 *     summary: Get audit trail for specific entity
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
 */
router.get('/trail/:entityType/:entityId', auth, authorize('admin', 'hr_manager'), async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    const trail = await AuditLog.getAuditTrail(entityType, entityId);

    res.json({
      success: true,
      data: trail
    });
  } catch (error) {
    console.error('Get audit trail error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /audit/stats:
 *   get:
 *     summary: Get audit statistics
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
 */
router.get('/stats', auth, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const end = endDate || new Date().toISOString();

    const stats = await AuditLog.getActivityStats(start, end);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get audit stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /audit/export/csv:
 *   get:
 *     summary: Export audit logs as CSV
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *       - in: query
 *         name: entityType
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: CSV file download
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 */
router.get('/export/csv', auth, authorize('admin', 'hr_manager'), async (req, res) => {
  try {
    const { userId, action, entityType, startDate, endDate } = req.query;
    let logs;

    // Get filtered logs using the same logic as the regular logs endpoint
    if (startDate && endDate) {
      logs = await AuditLog.findByDateRange(startDate, endDate);
    } else if (userId) {
      logs = await AuditLog.findByUser(userId);
    } else if (action) {
      logs = await AuditLog.findByAction(action);
    } else {
      logs = await AuditLog.findAll();
    }

    if (entityType) {
      logs = logs.filter(log => log.resource === entityType);
    }

    // Sort by newest first
    logs = logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Convert logs to CSV format
    const csvHeaders = [
      'ID',
      'Timestamp',
      'User ID',
      'Action',
      'Resource Type',
      'Resource ID',
      'Details',
      'IP Address',
      'User Agent'
    ];

    const csvRows = logs.map(log => {
      // Parse details JSON safely
      let details = '';
      try {
        const parsedDetails = JSON.parse(log.details || '{}');
        details = Object.entries(parsedDetails)
          .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
          .join('; ');
      } catch (e) {
        details = log.details || '';
      }

      return [
        log.id || '',
        log.createdAt || '',
        log.userId || '',
        log.action || '',
        log.resource || '',
        log.resourceId || '',
        details.replace(/"/g, '""'), // Escape quotes for CSV
        log.ipAddress || '',
        (log.userAgent || '').replace(/"/g, '""') // Escape quotes for CSV
      ];
    });

    // Create CSV content
    const csvContent = [
      csvHeaders.map(header => `"${header}"`).join(','),
      ...csvRows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `audit-logs-${timestamp}.csv`;

    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', Buffer.byteLength(csvContent));

    // Log the export action
    await AuditLog.create({
      action: 'export',
      entityType: 'audit',
      entityId: 'audit-logs',
      userId: req.user.id,
      metadata: {
        exportType: 'csv',
        recordCount: logs.length,
        filters: { userId, action, entityType, startDate, endDate },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    });

    // Send CSV content
    res.send(csvContent);

  } catch (error) {
    console.error('Export audit logs CSV error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export audit logs'
    });
  }
});

module.exports = router;