const AuditLog = require('../models/AuditLog');

const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      timestamp: new Date().toISOString()
    };

    if (req.user) {
      logData.userId = req.user.id;
    }

    console.log(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);

    if (req.user && shouldLogRequest(req)) {
      AuditLog.logUserAction(
        req.user.id,
        getActionFromRequest(req),
        getEntityTypeFromUrl(req.originalUrl),
        getEntityIdFromUrl(req.originalUrl) || req.originalUrl,
        null,
        {
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
          statusCode: res.statusCode,
          duration
        }
      ).catch(console.error);
    }
  });

  next();
};

const shouldLogRequest = (req) => {
  const excludePaths = [
    '/health',
    '/api-docs',
    '/favicon.ico'
  ];

  const excludePatterns = [
    /\/assets\//,
    /\/static\//,
    /\.(css|js|png|jpg|jpeg|gif|ico|svg)$/
  ];

  const path = req.originalUrl.split('?')[0];

  if (excludePaths.includes(path)) {
    return false;
  }

  return !excludePatterns.some(pattern => pattern.test(path));
};

const getActionFromRequest = (req) => {
  const method = req.method.toLowerCase();
  const mapping = {
    get: 'view',
    post: 'create',
    put: 'update',
    patch: 'update',
    delete: 'delete'
  };

  return mapping[method] || method;
};

const getEntityTypeFromUrl = (url) => {
  const pathSegments = url.split('/').filter(Boolean);

  if (pathSegments.length >= 3) {
    const entitySegment = pathSegments[2];

    const entityMapping = {
      auth: 'user',
      jobs: 'job',
      candidates: 'candidate',
      applications: 'application',
      interviews: 'interview',
      reports: 'report',
      admin: 'system',
      audit: 'audit'
    };

    return entityMapping[entitySegment] || entitySegment;
  }

  return 'system';
};

const getEntityIdFromUrl = (url) => {
  const pathSegments = url.split('/').filter(Boolean);

  if (pathSegments.length >= 4) {
    const possibleId = pathSegments[3];

    if (possibleId && possibleId.length > 5 && !possibleId.includes('?')) {
      return possibleId;
    }
  }

  return null;
};

const auditLogger = (action, entityType) => {
  return (req, res, next) => {
    const originalSend = res.send;

    res.send = function(body) {
      if (req.user && res.statusCode < 400) {
        const entityId = req.params.id ||
                        (typeof body === 'string' ? JSON.parse(body)?.data?.id : body?.data?.id) ||
                        'unknown';

        AuditLog.logUserAction(
          req.user.id,
          action,
          entityType,
          entityId,
          req.body,
          {
            ipAddress: req.ip,
            userAgent: req.get('User-Agent')
          }
        ).catch(console.error);
      }

      originalSend.call(this, body);
    };

    next();
  };
};

module.exports = {
  requestLogger,
  auditLogger
};