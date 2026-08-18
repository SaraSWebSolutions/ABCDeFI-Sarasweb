const nftService = require('./nft.service');

/**
 * GET /api/nfts
 * Returns NFT data from MongoDB
 */
exports.getAllNfts = async (req, res) => {
  try {
    const ownerAddress = req.query.walletAddress || req.query.wallet || req.headers['x-wallet-address'];
    const { type, level } = req.query;
    const nfts = await nftService.getNfts(ownerAddress, type, { level });
    return res.status(200).json({
      success: true,
      nfts,
      userLoanNfts: nfts,
      data: nfts,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllNftsPublic = exports.getAllNfts;

exports.getMyNfts = async (req, res) => {
  const wallet = req.user?.walletAddress || req.user?.wallet || req.headers['x-wallet-address'];
  req.query.walletAddress = wallet;
  return exports.getAllNfts(req, res);
};

exports.getNFTByTypes = async (req, res) => {
  try {
    const ownerAddress =
      req.query.walletAddress ||
      req.query.wallet ||
      req.headers["x-wallet-address"];

    const { type, level } = req.query;

    if (!type) {
      return res.status(400).json({
        success: false,
        message: "NFT type is required"
      });
    }

    const allowedTypes = [
      "Loan NFT",
      "Franchise NFT",
      "Legion NFT"
    ];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid NFT type",
        allowedTypes
      });
    }

    const nfts = await nftService.getNfts(ownerAddress, type, { level });

    return res.status(200).json({
      success: true,
      type,
      count: nfts.length,
      nfts,
      data: nfts
    });
  } catch (error) {
    const status = error.statusCode || 500;

    return res.status(status).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * GET /api/nfts/user/:wallet
 */
exports.getNftsByUserWallet = async (req, res) => {
  try {
    const { wallet } = req.params;
    const nfts = await nftService.getNftsByUserWallet(wallet);
    return res.status(200).json({
      success: true,
      nfts,
      data: nfts,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * GET /api/nfts/:tokenId
 */
exports.getNftByTokenId = async (req, res) => {
  try {
    const { tokenId } = req.params;
    const nft = await nftService.getNftByTokenId(tokenId);
    return res.status(200).json({
      success: true,
      nft,
      data: nft,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * POST /api/nfts
 * Creates a new NFT record in MongoDB (generic)
 */
exports.createNft = async (req, res) => {
  try {
    const nft = await nftService.createNft(req.body);
    return res.status(201).json({
      success: true,
      data: nft,
      nft,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * POST /api/nfts/loan
 */
exports.createLoanNft = async (req, res) => {
  try {
    const nft = await nftService.createLoanNft(req.body);
    return res.status(201).json({
      success: true,
      nft,
      data: nft,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * POST /api/nfts/franchise
 */
exports.createFranchiseNft = async (req, res) => {
  try {
    const nft = await nftService.createFranchiseNft(req.body);
    return res.status(201).json({
      success: true,
      nft,
      data: nft,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * POST /api/nfts/legion
 */
exports.createLegionNft = async (req, res) => {
  try {
    const nft = await nftService.createLegionNft(req.body);
    return res.status(201).json({
      success: true,
      nft,
      data: nft,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * GET /api/nfts/legion-hierarchy
 */
exports.getLegionHierarchy = async (req, res) => {
  try {
    const hierarchy = await nftService.getLegionHierarchy();
    return res.status(200).json({
      success: true,
      data: hierarchy,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};
