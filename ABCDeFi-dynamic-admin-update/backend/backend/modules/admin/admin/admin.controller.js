const Admin = require('./admin.model');
const UserAccount = require('../../user/userAccount/userAccount.model');
const Notification = require('../../user/notification/notification.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../../../config/default');

exports.register = async (req, res, next) => {
  const { name, email, password } = req.body;
  try {
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'All details required' });
    const exists = await Admin.findOne({ email: String(email).trim().toLowerCase() });
    if (exists) return res.status(400).json({ success: false, message: 'Account already registered' });
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) return res.status(400).json({ success: false, message: 'Password must be at least 8 characters and include uppercase, number and special character' });
    const admin = await Admin.create({ name, email: String(email).trim().toLowerCase(), password: await bcrypt.hash(password, 10), role: 'admin' });
    return res.status(201).json({ success: true, message: 'Account registered successfully', data: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and Password required' });
    const admin = await Admin.findOne({ email: String(email).trim().toLowerCase() });
    if (!admin) return res.status(404).json({ success: false, message: 'Account not found' });
    if (!(await bcrypt.compare(password, admin.password))) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const token = jwt.sign({ id: admin._id, name: admin.name, email: admin.email, role: 'admin' }, config.jwt, { expiresIn: '1d' });
    return res.json({ success: true, message: 'Logged in successfully', token, admin: { id: admin._id, name: admin.name, email: admin.email, role: 'admin' } });
  } catch (err) { next(err); }
};

exports.dashboard = async (_req, res, next) => {
  try {
    const [users, verifiedUsers, suspendedUsers, pendingKyc, admins, notifications] = await Promise.all([
      UserAccount.countDocuments(),
      UserAccount.countDocuments({ isKYC: true }),
      UserAccount.countDocuments({ isSuspended: true }),
      UserAccount.countDocuments({ kycStatus: 'pending' }),
      Admin.countDocuments(),
      Notification.countDocuments(),
    ]);
    const recentUsers = await UserAccount.find({}, { password: 0, otp: 0, loginOtp: 0, refreshToken: 0 }).sort({ createdAt: -1 }).limit(10).lean();
    res.json({ success: true, data: { users, verifiedUsers, suspendedUsers, pendingKyc, admins, notifications, recentUsers, generatedAt: new Date().toISOString() } });
  } catch (err) { next(err); }
};
