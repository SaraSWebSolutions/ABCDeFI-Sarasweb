const UserAccount = require('../../user/userAccount/userAccount.model');
const bcrypt = require('bcrypt');

const safeProjection = '-password -otp -loginOtp -refreshToken -walletLoginNonce';

exports.listUsers = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 100);
    const search = String(req.query.search || '').trim();
    const filter = {};
    if (req.query.kycStatus && ['pending', 'approved', 'rejected'].includes(req.query.kycStatus)) filter.kycStatus = req.query.kycStatus;
    if (req.query.status === 'suspended') filter.isSuspended = true;
    if (req.query.status === 'active') filter.isSuspended = false;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { country: { $regex: search, $options: 'i' } },
      { walletAddress: { $regex: search, $options: 'i' } },
    ];
    const [items, total] = await Promise.all([
      UserAccount.find(filter, safeProjection).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      UserAccount.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const allowed = ['isSuspended', 'isKYC', 'kycStatus', 'notification', 'role', 'country'];
    const update = {};
    for (const key of allowed) if (req.body[key] !== undefined) update[key] = req.body[key];
    if (update.isKYC !== undefined && update.kycStatus === undefined) update.kycStatus = update.isKYC ? 'approved' : 'pending';
    const user = await UserAccount.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true, projection: safeProjection }).lean();
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const password = String(req.body.password || '');
    if (password.length < 8) return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    const user = await UserAccount.findByIdAndUpdate(req.params.id, { $set: { password: await bcrypt.hash(password, 10) } }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await UserAccount.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) { next(err); }
};
