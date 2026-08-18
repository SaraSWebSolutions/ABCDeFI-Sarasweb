const crypto = require('crypto');
const Deposit = require('./deposit.model');
const UserAccount = require('../userAccount/userAccount.model');
const Wallet = require('../userAccount/wallet.model');

/**
 * Creates a new Deposit record when a user initiates or completes a deposit transaction on-chain.
 */
exports.createDeposit = async (req, res) => {
  try {
    const { token, amount, walletAddress, loanId, txHash, chainId, usdValue } = req.body;
    const userId = req.user.id;

    // 1. Verify User KYC
    const user = await UserAccount.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (user.kycStatus !== 'approved') {
      return res.status(403).json({ success: false, message: 'KYC not approved. Cannot deposit collateral.' });
    }

    // 2. Verify Wallet
    const wallet = await Wallet.findOne({ userId, walletAddress: walletAddress.toLowerCase(), verified: true });
    if (!wallet) {
      return res.status(403).json({ success: false, message: 'Unverified wallet. Please link and verify your wallet first.' });
    }

    // 3. Create Deposit Record
    const depositId = crypto.randomUUID();
    const deposit = new Deposit({
      depositId,
      userId,
      walletAddress: walletAddress.toLowerCase(),
      loanId: loanId || null,
      token,
      amount,
      usdValue: usdValue || '0',
      chainId: chainId || wallet.chainId,
      txHash,
      status: 'Pending' // The transaction has been signed and sent, waiting for blockchain confirmation
    });

    await deposit.save();

    res.status(201).json({
      success: true,
      message: 'Deposit recorded successfully',
      data: {
        depositId: deposit.depositId,
        txHash: deposit.txHash,
        status: deposit.status
      }
    });

  } catch (error) {
    console.error('Create Deposit Error:', error);
    res.status(500).json({ success: false, message: 'Server error creating deposit' });
  }
};

/**
 * Get deposits for the authenticated user
 */
exports.getDeposits = async (req, res) => {
  try {
    const userId = req.user.id;
    const deposits = await Deposit.find({ userId }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: deposits
    });
  } catch (error) {
    console.error('Get Deposits Error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving deposits' });
  }
};
