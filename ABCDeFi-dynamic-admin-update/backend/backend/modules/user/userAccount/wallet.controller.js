const crypto = require('crypto');
const ethers = require('ethers');
const Wallet = require('./wallet.model');
const UserAccount = require('./userAccount.model');
const config = require('../../../config/default');

// Helper to generate a cryptographically secure nonce
function generateNonce() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * GET /wallet/nonce
 * Returns a nonce for the authenticated user to sign.
 * The nonce is stored in the user's document (walletNonce) and expires after config.walletNonceTTL seconds.
 */
async function getWalletNonce(req, res) {
  try {
    const userId = req.user.id; // auth middleware attaches user
    const nonce = generateNonce();
    // Store nonce and expiry in the user document
    await UserAccount.findByIdAndUpdate(userId, {
      walletLoginNonce: nonce,
      walletLoginNonceExpires: new Date(Date.now() + (config.walletNonceTTL || 300) * 1000)
    });
    res.json({ success: true, nonce, message: 'Sign this nonce with your wallet to verify ownership.' });
  } catch (err) {
    console.error('Error generating wallet nonce:', err);
    res.status(500).json({ success: false, message: 'Failed to generate nonce.' });
  }
}

/**
 * POST /wallet/verify
 * Body: { walletAddress, signature, chainId, walletType }
 * Verifies the signature against the stored nonce and links the wallet to the user.
 */
async function verifyAndLinkWallet(req, res) {
  const { walletAddress, signature, chainId, walletType } = req.body;
  if (!walletAddress || !signature || !chainId || !walletType) {
    return res.status(400).json({ success: false, message: 'Missing required fields.' });
  }

  // Enforce allowed chains
  const allowed = config.allowedChains || [56, 97];
  if (!allowed.includes(Number(chainId))) {
    return res.status(400).json({ success: false, message: 'Unsupported network. Please switch to BNB Smart Chain.' });
  }

  try {
    const userId = req.user.id;
    const user = await UserAccount.findById(userId);
    if (!user || !user.walletLoginNonce) {
      return res.status(400).json({ success: false, message: 'No nonce found. Request a new nonce.' });
    }
    // Check expiry
    if (user.walletLoginNonceExpires && user.walletLoginNonceExpires < new Date()) {
      return res.status(400).json({ success: false, message: 'Nonce expired. Request a new nonce.' });
    }
    // Recover address from signature
    const recovered = ethers.verifyMessage(user.walletLoginNonce, signature);
    if (recovered.toLowerCase() !== walletAddress.toLowerCase()) {
      return res.status(400).json({ success: false, message: 'Signature verification failed.' });
    }
    // Upsert wallet document (one primary wallet per user)
    await Wallet.findOneAndUpdate(
      { userId },
      {
        userId,
        walletAddress: walletAddress.toLowerCase(),
        walletType,
        chainId: Number(chainId),
        verified: true,
        linkedAt: new Date(),
        lastConnectedAt: new Date()
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    // Clear nonce fields
    user.walletLoginNonce = undefined;
    user.walletLoginNonceExpires = undefined;
    await user.save();
    res.json({ success: true, message: 'Wallet verified and linked successfully.' });
  } catch (err) {
    console.error('Error verifying wallet signature:', err);
    res.status(500).json({ success: false, message: 'Server error during verification.' });
  }
}

module.exports = { getWalletNonce, verifyAndLinkWallet };
