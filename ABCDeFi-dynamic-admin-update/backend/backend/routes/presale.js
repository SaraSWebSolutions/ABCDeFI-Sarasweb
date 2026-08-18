const express = require('express');

const router = express.Router();

const whitelistDb = new Map();
const kycDb = new Map();
const referralDb = new Map();

router.get('/stats', (req, res) => {
  return res.json({
    success: true,
    data: {
      softCap: "100 ETH",
      hardCap: "1000 ETH",
      totalRaisedETH: "485.5 ETH",
      totalTokensSold: "485,500,000 ABCD",
      minBuy: "0.1 ETH",
      maxBuy: "10 ETH",
      tokenPriceETH: "0.001 ETH",
      status: "ACTIVE"
    }
  });
});

router.get('/whitelist/:address', (req, res) => {
  const { address } = req.params;
  const normalized = address.toLowerCase();
  const isWhitelisted = whitelistDb.get(normalized) || false;
  return res.json({ success: true, address, isWhitelisted });
});

router.post('/whitelist', (req, res) => {
  const { addresses, status } = req.body;
  if (!Array.isArray(addresses)) {
    return res.status(400).json({ success: false, message: 'Addresses must be an array' });
  }

  addresses.forEach((addr) => {
    whitelistDb.set(addr.toLowerCase(), Boolean(status));
  });

  return res.json({
    success: true,
    message: `Updated ${addresses.length} addresses whitelist status to ${Boolean(status)}`,
  });
});

router.get('/kyc/:address', (req, res) => {
  const { address } = req.params;
  const normalized = address.toLowerCase();
  const kycData = kycDb.get(normalized) || { status: 'NOT_SUBMITTED', tier: 0 };
  return res.json({ success: true, address, kyc: kycData });
});

router.post('/kyc/submit', (req, res) => {
  const { address, fullName, country, idDocument } = req.body;
  if (!address || !fullName || !country) {
    return res.status(400).json({ success: false, message: 'Missing required KYC fields' });
  }

  const normalized = address.toLowerCase();
  const record = {
    fullName,
    country,
    idDocument: idDocument || 'PENDING_UPLOAD',
    status: 'VERIFIED',
    tier: 1,
    updatedAt: new Date().toISOString(),
  };

  kycDb.set(normalized, record);
  whitelistDb.set(normalized, true);

  return res.json({ success: true, message: 'KYC verified successfully', kyc: record });
});

router.post('/referral/generate', (req, res) => {
  const { address } = req.body;
  if (!address) {
    return res.status(400).json({ success: false, message: 'Address required' });
  }

  const normalized = address.toLowerCase();
  let code = referralDb.get(normalized);
  if (!code) {
    code = 'REF-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    referralDb.set(normalized, code);
  }

  return res.json({ success: true, address, referralCode: code });
});

module.exports = router;
