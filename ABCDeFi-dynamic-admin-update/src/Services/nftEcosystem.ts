// ==========================================
// Steps 17-19: NFT Ecosystem — Participant, Gift & Barter NFTs
// ==========================================

// ===========================
// Step 17: Participant NFT
// ===========================
export interface ParticipantNFT {
  tokenId: string;
  owner: string;
  badgeName: string;
  activity: string;
  tier: 'Bronze Participant' | 'Silver Participant' | 'Gold Participant' | 'Diamond Participant';
  achievedAt: string;
  points: number;
  description: string;
  icon: string;
  color: string;
  isOwned: boolean;
}

export interface ParticipantActivity {
  id: string;
  label: string;
  points: number;
  completed: boolean;
  icon: string;
}

export const PARTICIPANT_ACTIVITIES: ParticipantActivity[] = [
  { id: 'pa1', label: 'First Stake (Any Pool)', points: 50, completed: true, icon: '🥩' },
  { id: 'pa2', label: 'First Borrow Position', points: 100, completed: true, icon: '💳' },
  { id: 'pa3', label: 'Repay a Full Loan', points: 150, completed: false, icon: '✅' },
  { id: 'pa4', label: 'Refer 3 New Users', points: 75, completed: false, icon: '👥' },
  { id: 'pa5', label: 'Complete All 6 Courses', points: 200, completed: false, icon: '🎓' },
  { id: 'pa6', label: 'Mint a Reputation NFT', points: 50, completed: true, icon: '🏆' },
  { id: 'pa7', label: 'Participate in Governance Vote', points: 100, completed: false, icon: '🗳️' },
  { id: 'pa8', label: 'Hold ABCD for 90+ Days', points: 125, completed: false, icon: '⏳' },
];

export const PARTICIPANT_NFTS: ParticipantNFT[] = [
  {
    tokenId: '#PART-0023',
    owner: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    badgeName: 'DeFi Initiate',
    activity: 'First Stake & Borrow',
    tier: 'Silver Participant',
    achievedAt: 'June 2026',
    points: 200,
    description: 'Awarded to protocol participants who have completed their first stake and borrow operations.',
    icon: '🥈',
    color: 'from-slate-700/30 to-slate-900/30 border-slate-400/40',
    isOwned: true,
  },
  {
    tokenId: '#PART-0088',
    owner: '0x3C44CdD46a9380a46014605930064d7879e96f13',
    badgeName: 'Protocol Champion',
    activity: 'Completed All Milestones',
    tier: 'Diamond Participant',
    achievedAt: 'Mar 2026',
    points: 850,
    description: 'Exclusive Diamond badge for users who have completed every ABCDeFi protocol milestone.',
    icon: '💎',
    color: 'from-cyan-700/30 to-indigo-900/30 border-cyan-400/50',
    isOwned: false,
  },
];

// ===========================
// Step 18: Gift NFT
// ===========================
export interface GiftNFT {
  tokenId: string;
  from: string;
  to: string;
  message: string;
  occasion: 'Birthday' | 'Achievement' | 'Referral Bonus' | 'Holiday' | 'Custom';
  giftAmount: string;
  wrappingTheme: string;
  icon: string;
  color: string;
  isRedeemed: boolean;
  sentAt: string;
}

export const GIFT_NFTS: GiftNFT[] = [
  {
    tokenId: '#GIFT-1142',
    from: 'BlockchainBob',
    to: 'Alex Rivers',
    message: '🎉 Congrats on your first loan repayment! Keep building wealth on-chain!',
    occasion: 'Achievement',
    giftAmount: '500 ABCD',
    wrappingTheme: 'Golden Celebration',
    icon: '🎁',
    color: 'from-amber-600/20 to-yellow-900/20 border-amber-500/40',
    isRedeemed: false,
    sentAt: 'July 20, 2026',
  },
  {
    tokenId: '#GIFT-0789',
    from: 'NFT Empress',
    to: 'Alex Rivers',
    message: '🚀 Welcome to the ABCDeFi ecosystem! Staking bonus inside.',
    occasion: 'Referral Bonus',
    giftAmount: '250 ABCD',
    wrappingTheme: 'Cosmic Purple',
    icon: '🎀',
    color: 'from-purple-700/20 to-indigo-900/20 border-purple-500/40',
    isRedeemed: true,
    sentAt: 'June 5, 2026',
  },
];

// ===========================
// Step 19: Barter NFT
// ===========================
export interface BarterNFT {
  tokenId: string;
  owner: string;
  offerAsset: string;
  wantAsset: string;
  offerAmount: string;
  wantAmount: string;
  status: 'Open' | 'Matched' | 'Completed' | 'Cancelled';
  expiresAt: string;
  listedAt: string;
  icon: string;
  color: string;
}

export const BARTER_NFTS: BarterNFT[] = [
  {
    tokenId: '#BARTER-0055',
    owner: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    offerAsset: 'ABCD Tokens',
    wantAsset: 'ETH',
    offerAmount: '10,000 ABCD',
    wantAmount: '2.5 ETH',
    status: 'Open',
    expiresAt: 'Aug 15, 2026',
    listedAt: 'July 29, 2026',
    icon: '🔄',
    color: 'from-emerald-700/20 to-teal-900/20 border-emerald-500/40',
  },
  {
    tokenId: '#BARTER-0099',
    owner: '0x3C44CdD46a9380a46014605930064d7879e96f13',
    offerAsset: 'Guru NFT #GURU-0042',
    wantAsset: 'ABCD Tokens',
    offerAmount: '1 Guru NFT (Grand)',
    wantAmount: '25,000 ABCD',
    status: 'Open',
    expiresAt: 'Aug 20, 2026',
    listedAt: 'July 25, 2026',
    icon: '⚖️',
    color: 'from-indigo-700/20 to-purple-900/20 border-indigo-500/40',
  },
  {
    tokenId: '#BARTER-0034',
    owner: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    offerAsset: 'Staking Position',
    wantAsset: 'Reputation NFT',
    offerAmount: '50,000 ABCD Staked',
    wantAmount: '1 Gold Reputation NFT',
    status: 'Matched',
    expiresAt: 'Matched',
    listedAt: 'July 10, 2026',
    icon: '🤝',
    color: 'from-amber-700/20 to-orange-900/20 border-amber-500/40',
  },
];

// Service Functions
export async function claimParticipantNFT(walletAddress: string): Promise<ParticipantNFT> {
  await new Promise((r) => setTimeout(r, 600));
  return { ...PARTICIPANT_NFTS[0], tokenId: `#PART-${Math.floor(Math.random() * 9000 + 1000)}`, owner: walletAddress, isOwned: true };
}

export async function sendGiftNFT(to: string, message: string, amount: string, occasion: GiftNFT['occasion']): Promise<GiftNFT> {
  await new Promise((r) => setTimeout(r, 700));
  return {
    tokenId: `#GIFT-${Math.floor(Math.random() * 9000 + 1000)}`,
    from: 'Alex Rivers',
    to,
    message,
    occasion,
    giftAmount: amount,
    wrappingTheme: 'Golden Celebration',
    icon: '🎁',
    color: 'from-amber-600/20 to-yellow-900/20 border-amber-500/40',
    isRedeemed: false,
    sentAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
  };
}

export async function redeemGiftNFT(tokenId: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 500));
}

export async function createBarterListing(offer: string, want: string, offerAmount: string, wantAmount: string): Promise<BarterNFT> {
  await new Promise((r) => setTimeout(r, 600));
  return {
    tokenId: `#BARTER-${Math.floor(Math.random() * 9000 + 1000)}`,
    owner: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    offerAsset: offer,
    wantAsset: want,
    offerAmount,
    wantAmount,
    status: 'Open',
    expiresAt: 'Aug 30, 2026',
    listedAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    icon: '🔄',
    color: 'from-emerald-700/20 to-teal-900/20 border-emerald-500/40',
  };
}

// ==========================================
// Marketplace Fees, NFT Airdrops & Rules Services
// ==========================================

export interface FeeDiscountTier {
  tierName: string;
  minReputationScore: number;
  feeDiscountPercent: number;
  effectiveTradingFeeBps: number;
  badge: string;
}

export const MARKETPLACE_FEE_TIERS: FeeDiscountTier[] = [
  { tierName: 'Standard User', minReputationScore: 300, feeDiscountPercent: 0, effectiveTradingFeeBps: 250, badge: 'Bronze' },
  { tierName: 'Silver Member', minReputationScore: 580, feeDiscountPercent: 15, effectiveTradingFeeBps: 212, badge: 'Silver' },
  { tierName: 'Gold Supporter', minReputationScore: 670, feeDiscountPercent: 50, effectiveTradingFeeBps: 125, badge: 'Gold' },
  { tierName: 'Platinum / Diamond VIP', minReputationScore: 800, feeDiscountPercent: 100, effectiveTradingFeeBps: 0, badge: 'VIP' },
];

export interface AirdropCampaign {
  id: string;
  title: string;
  description: string;
  rewardType: 'NFT' | 'Tokens' | 'Dual NFT + Token';
  rewardAmount: string;
  snapshotDate: string;
  eligibilityCriteria: string;
  totalPoolAllocated: string;
  totalClaimed: string;
  status: 'Active' | 'Scheduled' | 'Ended';
  icon: string;
}

export const AIRDROP_CAMPAIGNS: AirdropCampaign[] = [
  {
    id: 'AIRDROP-GENESIS-01',
    title: 'Legion Genesis Founder NFT Drop',
    description: 'Exclusive commemorative NFT drop for early testnet stakers and liquidity providers.',
    rewardType: 'Dual NFT + Token',
    rewardAmount: '1x Genesis Legion NFT + 2,500 ABCD',
    snapshotDate: 'Jul 01, 2026',
    eligibilityCriteria: 'Minimum 500 ABCD Staked prior to Jul 01, 2026',
    totalPoolAllocated: '1,000 NFTs + 2.5M ABCD',
    totalClaimed: '420 / 1,000 (42%)',
    status: 'Active',
    icon: '🪂',
  },
  {
    id: 'AIRDROP-GOV-02',
    title: 'Governance Pioneer Loyalty Token Airdrop',
    description: 'Reward distribution for DAO participants who voted on Protocol Proposals #101-105.',
    rewardType: 'Tokens',
    rewardAmount: '1,000 ABCD',
    snapshotDate: 'Jul 15, 2026',
    eligibilityCriteria: 'Voted on at least 2 governance proposals',
    totalPoolAllocated: '500,000 ABCD',
    totalClaimed: '185,000 / 500,000 (37%)',
    status: 'Active',
    icon: '🗳️',
  },
  {
    id: 'AIRDROP-SEASON-03',
    title: 'Season 2 Financial Education Mastery Drop',
    description: 'Upcoming rewards for users completing all 6 DeFi financial education modules.',
    rewardType: 'NFT',
    rewardAmount: '1x Scholar Master NFT Certificate',
    snapshotDate: 'Aug 15, 2026',
    eligibilityCriteria: '100% Score on Quiz Exams',
    totalPoolAllocated: '500 Certificates',
    totalClaimed: '0 / 500 (0%)',
    status: 'Scheduled',
    icon: '🎓',
  },
];

export interface GiftAndBarterRulesConfig {
  giftMinLockDays: number;
  giftYieldApyPct: number;
  barterMaxValuationSpreadPct: number;
  barterEscrowLockHours: number;
  antiScamEscrowRequired: boolean;
}

export const PROTOCOL_GIFT_BARTER_RULES: GiftAndBarterRulesConfig = {
  giftMinLockDays: 7,
  giftYieldApyPct: 8.5,
  barterMaxValuationSpreadPct: 10.0,
  barterEscrowLockHours: 24,
  antiScamEscrowRequired: true,
};

export function calculateMarketplaceFees(salePriceEth: number, reputationScore: number = 720) {
  const listingFeeBps = 100; // 1.0%
  const baseTradingFeeBps = 250; // 2.5%
  const royaltyFeeBps = 500; // 5.0%

  // Determine discount
  let discountPct = 0;
  if (reputationScore >= 800) discountPct = 100;
  else if (reputationScore >= 670) discountPct = 50;
  else if (reputationScore >= 580) discountPct = 15;

  const effectiveTradingFeeBps = baseTradingFeeBps * (1 - discountPct / 100);

  const listingFeeEth = (salePriceEth * listingFeeBps) / 10000;
  const tradingFeeEth = (salePriceEth * effectiveTradingFeeBps) / 10000;
  const royaltyFeeEth = (salePriceEth * royaltyFeeBps) / 10000;

  const totalDeductionEth = listingFeeEth + tradingFeeEth + royaltyFeeEth;
  const sellerNetProceedsEth = salePriceEth - totalDeductionEth;

  return {
    salePriceEth,
    listingFeeEth: parseFloat(listingFeeEth.toFixed(4)),
    tradingFeeEth: parseFloat(tradingFeeEth.toFixed(4)),
    royaltyFeeEth: parseFloat(royaltyFeeEth.toFixed(4)),
    totalDeductionEth: parseFloat(totalDeductionEth.toFixed(4)),
    sellerNetProceedsEth: parseFloat(sellerNetProceedsEth.toFixed(4)),
    discountPct,
  };
}

