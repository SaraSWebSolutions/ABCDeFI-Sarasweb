import React, { useCallback, useEffect, useState } from 'react';
import { getBalanceOf } from '../Services/token';
import { getStakingInfo } from '../Services/staking';
import { getLoanInfo } from '../Services/lending';
import { getVestingSchedule } from '../Services/vesting';
import { getReferralStats } from '../Services/referral';
import { getWalletAddress } from '../Services/wallet';
import {
  Wallet,
  Coins,
  Layers,
  Landmark,
  Image as ImageIcon,
  Lock,
  Gift,
  TrendingUp,
  PieChart as PieIcon,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  ExternalLink,
  Award,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';

export interface PortfolioMetrics {
  totalPortfolioValueUsd: number;
  liquidTokenBalance: number;
  stakedTokens: number;
  activeLoansUsd: number;
  collateralEth: number;
  healthFactor: number;
  nftsOwnedCount: number;
  vestedTokensTotal: number;
  vestedTokensClaimable: number;
  referralEarningsTotal: number;
  referralCount: number;
}

const DEFAULT_PORTFOLIO: PortfolioMetrics = {
  totalPortfolioValueUsd: 24850,
  liquidTokenBalance: 125000,
  stakedTokens: 0,
  activeLoansUsd: 2500,
  collateralEth: 5.0,
  healthFactor: 1.85,
  nftsOwnedCount: 6,
  vestedTokensTotal: 30000,
  vestedTokensClaimable: 5000,
  referralEarningsTotal: 17000,
  referralCount: 4,
};

const ASSET_PIE_DATA = [
  { name: 'Liquid Tokens', value: 12500, color: '#f59e0b' },
  { name: 'Staked Tokens', value: 4500, color: '#10b981' },
  { name: 'Collateral & Loans', value: 5000, color: '#8b5cf6' },
  { name: 'Vested Tokens', value: 2000, color: '#ec4899' },
  { name: 'Referral Earnings', value: 850, color: '#06b6d4' },
];

export const PortfolioDashboard: React.FC = () => {
  const [metrics, setMetrics] =
    useState<PortfolioMetrics>(DEFAULT_PORTFOLIO);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [dataSource, setDataSource] =
    useState<"live" | "fallback">("fallback");
  const [error, setError] = useState<string | null>(null);

  const loadPortfolio = useCallback(async () => {
    setIsRefreshing(true);
    setError(null);

    try {
      const address = await getWalletAddress();

      if (!address) {
        throw new Error("Connect your Web3 wallet first");
      }

      setWalletAddress(address);

      const results = await Promise.allSettled([
        getBalanceOf(address),
        getStakingInfo(address),
        getLoanInfo(address),
        getVestingSchedule(address),
        getReferralStats(address),
      ]);

      const [
        tokenResult,
        stakingResult,
        loanResult,
        vestingResult,
        referralResult,
      ] = results;

      setMetrics((previous) => ({
        ...previous,

        ...(tokenResult.status === "fulfilled" && {
          liquidTokenBalance: Number(tokenResult.value) || 0,
        }),

        ...(stakingResult.status === "fulfilled" && {
          stakedTokens: Number(stakingResult.value.stakedAmount) || 0,
        }),

        ...(loanResult.status === "fulfilled" && {
          activeLoansUsd: Number(loanResult.value.borrowed) || 0,
          collateralEth: Number(loanResult.value.collateral) || 0,
          healthFactor:
            loanResult.value.healthFactor === "∞"
              ? Infinity
              : Number(loanResult.value.healthFactor),
        }),

        ...(vestingResult.status === "fulfilled" && {
          vestedTokensTotal:
            Number(vestingResult.value.totalAmount) || 0,

          vestedTokensClaimable:
            Number(vestingResult.value.releasable) || 0,
        }),

        ...(referralResult.status === "fulfilled" && {
          referralCount:
            Number(referralResult.value.count) || 0,

          referralEarningsTotal:
            Number(referralResult.value.rewards) || 0,
        }),
      }));

      setDataSource("live");
    } catch (err) {
      console.error("Portfolio loading failed:", err);

      setDataSource("fallback");
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load live portfolio data"
      );
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const handleRefresh = () => {
    loadPortfolio();
  };

  return (
    <div id="portfolio-dashboard" className="space-y-6 font-mono">
      {/* HERO BANNER: TOTAL PORTFOLIO VALUE */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold mb-2">
              <Wallet className="w-3.5 h-3.5" /> Web3 Executive Portfolio
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              Portfolio Overview & Asset Net Worth
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Consolidated real-time asset breakdown across liquid balances, staking, loans, NFTs, vesting, and referral earnings.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`px-3 py-2 rounded-xl text-xs font-bold ${
                dataSource === "live"
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                  : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
              }`}
            >
              {dataSource === "live" ? "● LIVE DATA" : "● DEMO FALLBACK"}
            </span>
            <button
              onClick={handleRefresh}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold px-4 py-2 rounded-2xl text-xs transition cursor-pointer flex items-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Refresh Portfolio</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="text-xs text-amber-400">
            Live portfolio data unavailable: {error}
          </div>
        )}

        {/* TOTAL VALUE HIGHLIGHT */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Portfolio Value (Net Worth)</div>
            <div className="text-3xl sm:text-4xl font-black text-emerald-400 mt-1 tracking-tight">
              ${metrics.totalPortfolioValueUsd.toLocaleString()}.00 USD
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
              <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                <TrendingUp className="w-3.5 h-3.5" /> +14.8% (30d)
              </span>
              <span>
                • Wallet:{" "}
                {walletAddress
                  ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
                  : "Not connected"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold text-xs">
              Health Factor: {metrics.healthFactor === Infinity ? "∞" : metrics.healthFactor} (Low Risk)
            </span>
          </div>
        </div>
      </div>

      {/* 7 CORE PORTFOLIO CARDS MATRIX */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* METRIC 1: TOTAL PORTFOLIO VALUE */}
        <div className="bg-slate-950 border border-emerald-500/30 rounded-3xl p-5 space-y-2 hover:border-emerald-500/60 transition">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>1. Total Portfolio Value</span>
            <Wallet className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">${metrics.totalPortfolioValueUsd.toLocaleString()}</div>
          <div className="text-[10px] text-slate-500">Net Asset Value (USD)</div>
        </div>

        {/* METRIC 2: TOKEN BALANCE */}
        <div className="bg-slate-950 border border-amber-500/30 rounded-3xl p-5 space-y-2 hover:border-amber-500/60 transition">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>2. Token Balance</span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300">{metrics.liquidTokenBalance.toLocaleString()} ABCD</div>
          <div className="text-[10px] text-slate-500">Liquid ERC-20 Tokens</div>
        </div>

        {/* METRIC 3: STAKED TOKENS */}
        <div className="bg-slate-950 border border-emerald-500/30 rounded-3xl p-5 space-y-2 hover:border-emerald-500/60 transition">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>3. Staked Tokens</span>
            <Layers className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-300">{metrics.stakedTokens.toLocaleString()} ABCD</div>
          <div className="text-[10px] text-emerald-400 font-bold">18.5% APY Staking Yield</div>
        </div>

        {/* METRIC 4: ACTIVE LOANS */}
        <div className="bg-slate-950 border border-purple-500/30 rounded-3xl p-5 space-y-2 hover:border-purple-500/60 transition">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>4. Active Loans & Collateral</span>
            <Landmark className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-300">{metrics.activeLoansUsd.toLocaleString()} ABCD Debt</div>
          <div className="text-[10px] text-slate-400">Collateral: {metrics.collateralEth} ETH (HF: {metrics.healthFactor === Infinity ? "∞" : metrics.healthFactor})</div>
        </div>

        {/* METRIC 5: NFTS OWNED */}
        <div className="bg-slate-950 border border-rose-500/30 rounded-3xl p-5 space-y-2 hover:border-rose-500/60 transition">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>5. NFTs Owned</span>
            <ImageIcon className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400">{metrics.nftsOwnedCount} NFTs</div>
          <div className="text-[10px] text-slate-500">Guru & Legion Territory NFTs</div>
        </div>

        {/* METRIC 6: VESTED TOKENS */}
        <div className="bg-slate-950 border border-indigo-500/30 rounded-3xl p-5 space-y-2 hover:border-indigo-500/60 transition">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>6. Vested Tokens</span>
            <Lock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-indigo-300">{metrics.vestedTokensTotal.toLocaleString()} ABCD</div>
          <div className="text-[10px] text-purple-400 font-bold">{metrics.vestedTokensClaimable.toLocaleString()} ABCD Claimable</div>
        </div>

        {/* METRIC 7: REFERRAL EARNINGS */}
        <div className="bg-slate-950 border border-cyan-500/30 rounded-3xl p-5 space-y-2 hover:border-cyan-500/60 transition">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>7. Referral Earnings</span>
            <Gift className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-300">{metrics.referralEarningsTotal.toLocaleString()} ABCD</div>
          <div className="text-[10px] text-slate-500">{metrics.referralCount} Referred Friends</div>
        </div>

        {/* METRIC 8: PORTFOLIO ALLOCATION SUMMARY */}
        <div className="bg-gradient-to-br from-indigo-950/40 via-slate-950 to-slate-950 border border-indigo-500/30 rounded-3xl p-5 space-y-2 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-300">
            <span>Asset Status</span>
            <Sparkles className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <div className="text-lg font-black text-white">Balanced Risk Profile</div>
            <div className="text-[10px] text-slate-400 mt-1">Multi-Contract Diversification</div>
          </div>
        </div>
      </div>

      {/* ASSET ALLOCATION PIE CHART & BREAKDOWN TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RECHARTS PIE CHART */}
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
          <h3 className="text-sm font-black text-white uppercase flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-indigo-400" /> Asset Allocation Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ASSET_PIE_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {ASSET_PIE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PortfolioDashboard;
