import { Contract, parseEther, formatEther } from "ethers";
import { CONTRACTS } from "../Config/contracts";
import LendingPoolABI from "../abi/LendingPool.json";
import ReputationNFTABI from "../abi/ReputationNFT.json";
import { getProvider, getSigner, getWalletAddress } from "./wallet";

const MARKETPLACE_ABI = [
  "function createLoanRequest(uint256 principalAmount,uint256 interestRateBps,uint256 durationMonths,string purpose) payable returns (uint256)",
  "function fundLoanRequest(uint256 requestId)",
  "function cancelLoanRequest(uint256 requestId)",
  "function loanRequests(uint256) view returns (uint256 id,address borrower,uint256 principalAmount,uint256 interestRateBps,uint256 durationMonths,uint256 emiAmount,uint256 collateralETH,string purpose,uint8 status,address lender)",
];

const ERC20_ABI = [
  "function approve(address spender,uint256 amount) returns (bool)",
  "function allowance(address owner,address spender) view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
];

export interface CreditScoreMetrics {
  loansRepaid: number;
  latePayments: number;
  liquidations: number;
  referralsCount: number;
  walletAgeDays: number;
}

export interface CreditScoreResult {
  score: number;
  tier: "Poor" | "Fair" | "Good" | "Very Good" | "Excellent" | "Bronze" | "Silver" | "Gold" | "Platinum";
  reputationLevel: "Bronze" | "Silver" | "Gold" | "Platinum";
  ltvAllowance?: number;
  apyRate?: number;
  feeDiscount?: number;
  metrics?: CreditScoreMetrics;
}

/**
 * ABCDeFi reputation score.
 *
 * Score range: 300-850.
 * The calculation is intentionally deterministic and bounded so the
 * frontend never produces a score outside the documented credit range.
 */
export function calculateCreditScore(
  metrics: CreditScoreMetrics
): CreditScoreResult {
  const loansRepaid = Math.max(0, metrics.loansRepaid || 0);
  const latePayments = Math.max(0, metrics.latePayments || 0);
  const liquidations = Math.max(0, metrics.liquidations || 0);
  const referralsCount = Math.max(0, metrics.referralsCount || 0);
  const walletAgeDays = Math.max(0, metrics.walletAgeDays || 0);

  const repaymentPoints = Math.min(loansRepaid * 25, 250);

  const referralPoints = Math.min(
    referralsCount * 10,
    50
  );

  const walletAgePoints = Math.min(
    Math.floor(walletAgeDays / 30) * 5,
    100
  );

  const penalty =
    latePayments * 30 +
    liquidations * 100;

  const rawScore =
    300 +
    repaymentPoints +
    referralPoints +
    walletAgePoints -
    penalty;

  const score = Math.max(
    300,
    Math.min(850, rawScore)
  );

  let tier: CreditScoreResult["tier"];

  if (score >= 800) {
    tier = "Excellent";
  } else if (score >= 740) {
    tier = "Very Good";
  } else if (score >= 670) {
    tier = "Good";
  } else if (score >= 580) {
    tier = "Fair";
  } else {
    tier = "Poor";
  }

  let reputationLevel: CreditScoreResult["reputationLevel"];

  if (score >= 800) {
    reputationLevel = "Platinum";
  } else if (score >= 740) {
    reputationLevel = "Gold";
  } else if (score >= 670) {
    reputationLevel = "Silver";
  } else {
    reputationLevel = "Bronze";
  }

  const ltvAllowance =
    score >= 800 ? 50 :
    score >= 740 ? 45 :
    score >= 670 ? 40 :
    score >= 580 ? 35 :
    25;

  const apyRate =
    score >= 800 ? 7.5 :
    score >= 740 ? 8.0 :
    score >= 670 ? 9.0 :
    score >= 580 ? 10.0 :
    12.0;

  const feeDiscount =
    score >= 800 ? 50 :
    score >= 740 ? 35 :
    score >= 670 ? 20 :
    score >= 580 ? 10 :
    0;

  return {
    score,
    tier,
    reputationLevel,
    ltvAllowance,
    apyRate,
    feeDiscount,
    metrics,
  };
}

/**
 * Mint the Soulbound Reputation NFT using the real ReputationNFT contract.
 */
export async function mintOrSyncSoulboundReputationNFT(
  userAddress: string,
  score: number
) {
  if (!userAddress) {
    throw new Error("Wallet address is required.");
  }

  if (!/^0x[a-fA-F0-9]{40}$/.test(userAddress)) {
    throw new Error("Invalid wallet address.");
  }

  if (!Number.isInteger(score) || score < 300 || score > 850) {
    throw new Error("Credit score must be between 300 and 850.");
  }

  if (!CONTRACTS.reputationNFT) {
    throw new Error(
      "ReputationNFT contract address is not configured."
    );
  }

  const signer = await getSigner();

  const reputationNFT = new Contract(
    CONTRACTS.reputationNFT,
    ReputationNFTABI,
    signer
  );

  const metadataURI =
    `ipfs://abcdefi/reputation/${userAddress.toLowerCase()}/${score}`;

  const tx = await reputationNFT.mintReputationNFT(
    userAddress,
    score,
    metadataURI
  );

  return await tx.wait();
}

export async function getLendingContract(withSigner = false) {
  const providerOrSigner = withSigner
    ? await getSigner()
    : await getProvider();

  return new Contract(
    CONTRACTS.lending,
    LendingPoolABI,
    providerOrSigner
  );
}

export async function getLoanInfo(userAddress?: string) {
  const address = userAddress || (await getWalletAddress());
  const contract = await getLendingContract(false);

  const position = await contract.getLoanPosition(address);
  const maxBorrowable = await contract.maxBorrowableTokens(address);

  const borrowed = position.borrowedTokens as bigint;

  const healthFactor =
    borrowed === 0n
      ? "∞"
      : (
          Number(maxBorrowable + borrowed) /
          Number(borrowed)
        ).toFixed(4);

  return {
    collateral: formatEther(position.collateralETH),
    borrowed: formatEther(borrowed),
    healthFactor,
    active: position.active,
  };
}

export async function depositCollateral(amountEthString: string) {
  const contract = await getLendingContract(true);

  const tx = await contract.depositCollateral({
    value: parseEther(amountEthString),
  });

  return await tx.wait();
}

export async function borrowTokens(amountString: string) {
  const contract = await getLendingContract(true);

  const tx = await contract.borrowTokens(
    parseEther(amountString)
  );

  return await tx.wait();
}

export async function repayLoan(amountString: string) {
  const signer = await getSigner();

  const token = new Contract(
    CONTRACTS.token,
    ERC20_ABI,
    signer
  );

  const lending = await getLendingContract(true);

  const amount = parseEther(amountString);
  const owner = await signer.getAddress();

  const allowance = await token.allowance(
    owner,
    CONTRACTS.lending
  );

  if (allowance < amount) {
    const approval = await token.approve(
      CONTRACTS.lending,
      amount
    );

    await approval.wait();
  }

  const tx = await lending.repayLoan(amount);

  return await tx.wait();
}

export async function withdrawCollateral(
  amountEthString: string
) {
  const contract = await getLendingContract(true);

  const tx = await contract.withdrawCollateral(
    parseEther(amountEthString)
  );

  return await tx.wait();
}

export async function createMarketplaceLoan(
  borrowAmount: string,
  collateralEth: string,
  durationDays = 30,
  interestApyBps = 925,
  purpose = "ABCDeFi loan"
) {
  const signer = await getSigner();

  const contract = new Contract(
    CONTRACTS.loanMarketplace,
    MARKETPLACE_ABI,
    signer
  );

  const durationMonths = Math.max(
    1,
    Math.ceil(durationDays / 30)
  );

  const tx = await contract.createLoanRequest(
    parseEther(borrowAmount),
    interestApyBps,
    durationMonths,
    purpose,
    {
      value: parseEther(collateralEth),
    }
  );

  return await tx.wait();
}

export async function fundMarketplaceLoan(
  loanId: string,
  principalAmount: string
) {
  const signer = await getSigner();

  const token = new Contract(
    CONTRACTS.token,
    ERC20_ABI,
    signer
  );

  const marketplace = new Contract(
    CONTRACTS.loanMarketplace,
    MARKETPLACE_ABI,
    signer
  );

  const amount = parseEther(principalAmount);
  const owner = await signer.getAddress();

  const allowance = await token.allowance(
    owner,
    CONTRACTS.loanMarketplace
  );

  if (allowance < amount) {
    const approval = await token.approve(
      CONTRACTS.loanMarketplace,
      amount
    );

    await approval.wait();
  }

  const tx = await marketplace.fundLoanRequest(
    BigInt(loanId.replace("LOAN-", ""))
  );

  return await tx.wait();
}

export async function cancelMarketplaceLoan(
  loanId: string
) {
  const signer = await getSigner();

  const marketplace = new Contract(
    CONTRACTS.loanMarketplace,
    MARKETPLACE_ABI,
    signer
  );

  const tx = await marketplace.cancelLoanRequest(
    BigInt(loanId.replace("LOAN-", ""))
  );

  return await tx.wait();
}

export async function getMarketplaceLoan(
  loanId: string
) {
  const contract = new Contract(
    CONTRACTS.loanMarketplace,
    MARKETPLACE_ABI,
    await getProvider()
  );

  return await contract.loanRequests(
    BigInt(loanId.replace("LOAN-", ""))
  );
}

export function calculateAutoInterest(
  principal: number,
  interestApyBps: number,
  elapsedDays: number
): number {
  if (
    principal <= 0 ||
    interestApyBps <= 0 ||
    elapsedDays <= 0
  ) {
    return 0;
  }

  return (
    principal *
    (interestApyBps / 10000) *
    (elapsedDays / 365)
  );
}

export function calculateEmiDetails(
  principal: number,
  interestApyBps: number,
  durationMonths: number
) {
  if (
    principal <= 0 ||
    durationMonths <= 0
  ) {
    return {
      monthlyEmi: 0,
      totalInterest: 0,
      totalPayable: 0,
    };
  }

  const monthlyRate =
    interestApyBps / 10000 / 12;

  const factor = Math.pow(
    1 + monthlyRate,
    durationMonths
  );

  const monthlyEmi =
    monthlyRate === 0
      ? principal / durationMonths
      : (
          (principal *
            monthlyRate *
            factor) /
          (factor - 1)
        );

  const totalPayable =
    monthlyEmi * durationMonths;

  return {
    monthlyEmi,
    totalInterest:
      totalPayable - principal,
    totalPayable,
  };
}

export async function payLoanEmi(
  loanId: string,
  emiAmount: string
) {
  const signer = await getSigner();

  const token = new Contract(
    CONTRACTS.token,
    ERC20_ABI,
    signer
  );

  const emi = new Contract(
    CONTRACTS.emiManager,
    ["function payEMI(uint256 loanId)"],
    signer
  );

  const amount = parseEther(emiAmount);
  const owner = await signer.getAddress();

  const allowance = await token.allowance(
    owner,
    CONTRACTS.emiManager
  );

  if (allowance < amount) {
    const approval = await token.approve(
      CONTRACTS.emiManager,
      amount
    );

    await approval.wait();
  }

  const tx = await emi.payEMI(
    BigInt(loanId.replace("LOAN-", ""))
  );

  return await tx.wait();
}

export function evaluateMarginCallRisk(
  collateralEth: number,
  borrowedAbcd: number,
  ethPriceUsd = 0
) {
  if (ethPriceUsd <= 0) {
    return {
      ltvPercent: 0,
      healthFactor: 0,
      riskLevel: "Unknown" as const,
      maxBorrowAllowed: 0,
      collateralUsdValue: 0,
      isWarning: false,
      isCritical: false,
      isLiquidatable: false,
    };
  }

  const collateralUsdValue =
    collateralEth * ethPriceUsd;

  const ltvPercent =
    collateralUsdValue > 0
      ? (borrowedAbcd /
          collateralUsdValue) *
        100
      : 0;

  const maxBorrowAllowed =
    collateralUsdValue * 0.35;

  const healthFactor =
    borrowedAbcd > 0
      ? maxBorrowAllowed / borrowedAbcd
      : Infinity;

  const isLiquidatable =
    ltvPercent >= 80;

  const isCritical =
    !isLiquidatable && ltvPercent >= 70;

  return {
    ltvPercent,
    healthFactor,
    riskLevel: isLiquidatable
      ? ("Liquidatable" as const)
      : isCritical
        ? ("Warning" as const)
        : ("Safe" as const),
    maxBorrowAllowed,
    collateralUsdValue,
    isWarning: isCritical,
    isCritical,
    isLiquidatable,
  };
}

export async function executeLiquidation(
  borrowerAddress: string,
  debtToCover: string
) {
  const signer = await getSigner();

  const token = new Contract(
    CONTRACTS.token,
    ERC20_ABI,
    signer
  );

  const liquidation = new Contract(
    CONTRACTS.liquidation,
    [
      "function liquidatePosition(address borrower,uint256 debtToCover)",
    ],
    signer
  );

  const amount = parseEther(debtToCover);
  const owner = await signer.getAddress();

  const allowance = await token.allowance(
    owner,
    CONTRACTS.liquidation
  );

  if (allowance < amount) {
    const approval = await token.approve(
      CONTRACTS.liquidation,
      amount
    );

    await approval.wait();
  }

  const tx = await liquidation.liquidatePosition(
    borrowerAddress,
    amount
  );

  return await tx.wait();
}

export async function topUpCollateral(
  amountEth: string
) {
  return depositCollateral(amountEth);
}

export interface LoanNFTItem {
  tokenId: string;
  loanId: string;
  role: 'Borrower' | 'Lender';
  owner: string;
  amount: string;
  interestApyBps: number;
  durationDays: number;
  status: 'ACTIVE' | 'REPAID' | 'LIQUIDATED' | 'CANCELLED';
  mintedAt?: string;
}

export async function mintDualLoanNFTs(
  loanId: string,
  borrowerAddress: string,
  lenderAddress: string,
  principalAmount: string,
  interestApyBps: number,
  durationDays: number,
  status: 'ACTIVE' | 'REPAID' | 'LIQUIDATED' | 'CANCELLED' = 'ACTIVE'
) {
  if (!CONTRACTS.loanNFT) {
    return null;
  }
  try {
    const signer = await getSigner();
    const abi = [
      "function mintLoanCertificate(address borrower, address lender, uint256 principal, uint256 interestApyBps, uint256 durationDays) returns (uint256 borrowerTokenId, uint256 lenderTokenId)"
    ];
    const contract = new Contract(CONTRACTS.loanNFT, abi, signer);
    const tx = await contract.mintLoanCertificate(
      borrowerAddress,
      lenderAddress,
      parseEther(principalAmount || "0"),
      interestApyBps,
      durationDays
    );
    return await tx.wait();
  } catch (err) {
    console.warn("mintDualLoanNFTs contract call failed or bypassed:", err);
    return null;
  }
}

export async function fundLoanOnChain(loanId: string, amountEthString: string) {
  return fundMarketplaceLoan(loanId, amountEthString);
}

export async function payEMIOnChain(loanId: string, emiAmountString: string) {
  return payLoanEmi(loanId, emiAmountString);
}

export async function closeMarketplaceLoan(loanId: string) {
  return cancelMarketplaceLoan(loanId);
}

export interface MarketplaceLoan {
  id: string;
  borrower: string;
  lender?: string;
  borrowAmount: string;
  collateralEth: string;
  interestApyBps: number;
  durationDays: number;
  status: 'Open' | 'Funded' | 'Active' | 'Repaid' | 'Defaulted' | 'Liquidated' | 'Cancelled';
  purpose?: string;
  createdAt?: string;
}

export interface DefaultedLoanRecord {
  id: string;
  borrower: string;
  principalAmount: string;
  overdueDays: number;
  gracePeriodDaysRemaining: number;
  collateralEth: string;
  status: 'GRACE_PERIOD' | 'LIQUIDATION_READY';
}

export interface LiquidationRecord {
  id: string;
  loanId: string;
  borrower: string;
  liquidator: string;
  debtCovered: string;
  collateralSeizedEth: string;
  surplusToTreasuryEth: string;
  timestamp: string;
}

export const MOCK_DEFAULTED_LOANS: DefaultedLoanRecord[] = [
  {
    id: 'DEF-201',
    borrower: '0x3C44CdD46a9380a46014605930064d7879e96f13',
    principalAmount: '8,000 ABCD',
    overdueDays: 12,
    gracePeriodDaysRemaining: 2,
    collateralEth: '3.2',
    status: 'GRACE_PERIOD',
  },
  {
    id: 'DEF-202',
    borrower: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    principalAmount: '15,000 ABCD',
    overdueDays: 25,
    gracePeriodDaysRemaining: 0,
    collateralEth: '5.8',
    status: 'LIQUIDATION_READY',
  },
];

export const MOCK_LIQUIDATION_HISTORY: LiquidationRecord[] = [
  {
    id: 'LIQ-501',
    loanId: 'LOAN-980',
    borrower: '0x15d34AA54267DB7D7c367839AAf71A00a2C6A65E',
    liquidator: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    debtCovered: '10,000 ABCD',
    collateralSeizedEth: '4.2 ETH',
    surplusToTreasuryEth: '0.15 ETH',
    timestamp: '1 day ago',
  },
];

export function generateLoanReportData(loans: MarketplaceLoan[]) {
  const totalLoans = loans.length;
  const activeCount = loans.filter((l) => l.status === 'Active' || l.status === 'Funded').length;
  const repaidCount = loans.filter((l) => l.status === 'Repaid').length;
  const defaultedCount = loans.filter((l) => l.status === 'Defaulted' || l.status === 'Liquidated').length;

  return {
    totalLoans,
    activeCount,
    repaidCount,
    defaultedCount,
    repaymentRate: totalLoans > 0 ? ((repaidCount / totalLoans) * 100).toFixed(1) + '%' : '100%',
    defaultRate: totalLoans > 0 ? ((defaultedCount / totalLoans) * 100).toFixed(1) + '%' : '0%',
  };
}

export function downloadLoanReportCSV(loans: MarketplaceLoan[]) {
  const headers = ['ID', 'Borrower', 'Lender', 'Borrow Amount', 'Collateral (ETH)', 'APY (bps)', 'Duration (Days)', 'Status'];
  const rows = loans.map((l) => [
    l.id,
    l.borrower,
    l.lender || 'N/A',
    l.borrowAmount,
    l.collateralEth,
    l.interestApyBps,
    l.durationDays,
    l.status,
  ]);
  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `abcdefi_loan_report_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
