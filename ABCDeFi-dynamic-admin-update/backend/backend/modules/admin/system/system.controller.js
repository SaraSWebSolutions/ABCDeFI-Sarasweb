const mongoose = require('mongoose');
const UserAccount = require('../../user/userAccount/userAccount.model');
const Notification = require('../../user/notification/notification.model');
const { adminEvents } = require('../../../services/adminEvents');

const SettingSchema = new mongoose.Schema({ key: { type: String, unique: true }, value: mongoose.Schema.Types.Mixed }, { timestamps: true });
const SystemSetting = mongoose.models.SystemSetting || mongoose.model('SystemSetting', SettingSchema);

exports.getSettings = async (_req, res, next) => {
  try { const rows = await SystemSetting.find().sort({ key: 1 }).lean(); res.json({ success: true, data: Object.fromEntries(rows.map(r => [r.key, r.value])) }); }
  catch (e) { next(e); }
};
exports.updateSettings = async (req, res, next) => {
  try {
    const entries = Object.entries(req.body || {});
    for (const [key, value] of entries) await SystemSetting.findOneAndUpdate({ key }, { $set: { value } }, { upsert: true, new: true });
    const data = Object.fromEntries(entries);
    adminEvents.emit('settings.updated', { data, at: new Date().toISOString() });
    res.json({ success: true, data });
  } catch (e) { next(e); }
};
exports.broadcast = async (req, res, next) => {
  try {
    const { title, message, type = 'System' } = req.body || {};
    if (!title || !message) return res.status(400).json({ success: false, message: 'Title and message are required' });
    const users = await UserAccount.find({}, { _id: 1 }).lean();
    if (users.length) await Notification.insertMany(users.map(u => ({ userId: u._id, title, message, type })));
    const event = { title, message, type, recipients: users.length, at: new Date().toISOString() };
    adminEvents.emit('notification.broadcast', event);
    res.status(201).json({ success: true, data: event });
  } catch (e) { next(e); }
};
