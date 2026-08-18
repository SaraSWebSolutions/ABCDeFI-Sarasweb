const express = require('express');
const router = express.Router();
const Notification = require('./notification.model');
const auth = require('../../../middleware/authMiddleware');

router.get('/', auth, async (req, res, next) => {
  try {
    const items = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(100).lean();
    res.json({ success: true, data: items });
  } catch (e) { next(e); }
});
router.post('/clear-notification/:id', auth, async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: !!notification, message: notification ? 'Removed successfully' : 'Notification not found' });
  } catch (e) { next(e); }
});
router.post('/clear', auth, async (req, res, next) => {
  try { await Notification.deleteMany({ userId: req.user.id }); res.json({ success: true, message: 'Notifications cleared' }); }
  catch (e) { next(e); }
});
router.post('/mark-read/:id', auth, async (req, res, next) => {
  try { await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { isRead: true }); res.json({ success: true }); }
  catch (e) { next(e); }
});
module.exports = router;
