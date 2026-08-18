const auth = require('./authMiddleware');

/** Require an authenticated administrator for privileged API operations. */
module.exports = [
  auth,
  (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Administrator access required' });
    }
    next();
  },
];
