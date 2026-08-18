const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserAccount', default: null, index: true },
  title: { type: String, default: 'ABCDeFi' },
  message: { type: String, required: true },
  type: { type: String, default: 'System', index: true },
  tokenId: { type: String, default: '' },
  walletAddress: { type: String, default: '' },
  price: { type: String, default: '' },
  txHash: { type: String, default: '' },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true });

module.exports = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
