const JWTUtils = require('../utils/jwt');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

const auth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const token = authHeader.substring(7);

    try {
      const decoded = JWTUtils.verifyToken(token);
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid token. User not found.'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account is inactive.'
        });
      }

      req.user = User.getPublicFields(user);
      next();
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Authentication required.'
      });
    }

    if (!roles.includes(req.user.role)) {
      AuditLog.logUserAction(
        req.user.id,
        'unauthorized_access',
        'system',
        req.originalUrl,
        { requiredRoles: roles, userRole: req.user.role },
        { ipAddress: req.ip, userAgent: req.get('User-Agent') }
      );

      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }

    const token = authHeader.substring(7);

    try {
      const decoded = JWTUtils.verifyToken(token);
      const user = await User.findById(decoded.id);

      if (user && user.isActive) {
        req.user = User.getPublicFields(user);
      } else {
        req.user = null;
      }
    } catch (jwtError) {
      req.user = null;
    }

    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    req.user = null;
    next();
  }
};

const checkPermission = (resource, action) => {
  return (req, res, next) => {
    const userRole = req.user.role;

    const permissions = {
      admin: ['*'],
      hr_manager: [
        'jobs:*',
        'candidates:*',
        'applications:*',
        'interviews:*',
        'reports:read',
        'audit:read',
        'users:read'
      ],
      recruiter: [
        'jobs:read',
        'candidates:*',
        'applications:*',
        'interviews:*',
        'reports:read'
      ],
      interviewer: [
        'candidates:read',
        'applications:read',
        'interviews:read',
        'interviews:update'
      ],
      hiring_manager: [
        'jobs:read',
        'jobs:update',
        'candidates:read',
        'applications:read',
        'applications:update',
        'interviews:read',
        'reports:read'
      ]
    };

    const userPermissions = permissions[userRole] || [];
    const requiredPermission = `${resource}:${action}`;

    const hasPermission = userPermissions.includes('*') ||
                         userPermissions.includes(requiredPermission) ||
                         userPermissions.includes(`${resource}:*`);

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required permission: ${requiredPermission}`
      });
    }

    next();
  };
};

const rateLimiter = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const requests = new Map();

  return (req, res, next) => {
    const identifier = req.user ? req.user.id : req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;

    if (!requests.has(identifier)) {
      requests.set(identifier, []);
    }

    const userRequests = requests.get(identifier);
    const recentRequests = userRequests.filter(timestamp => timestamp > windowStart);

    if (recentRequests.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }

    recentRequests.push(now);
    requests.set(identifier, recentRequests);

    next();
  };
};

module.exports = {
  auth,
  authorize,
  optionalAuth,
  checkPermission,
  rateLimiter
};