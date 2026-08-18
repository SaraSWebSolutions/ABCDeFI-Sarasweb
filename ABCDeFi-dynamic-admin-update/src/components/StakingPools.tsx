import React, { useState } from 'react';
import { ShieldCheck, Zap, Lock, Award, TrendingUp, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useWallet } from '../Context/WalletContext';

interface StakingPool {
  id: string;
  name: string;
  token: string;
  apy: number;
  lockPeriodDays: number;
  totalStaked: number;
  userStaked: number;
  userRewards: number;
  status: 'Active' | 'Upcoming';
}

const INITIAL_POOLS: StakingPool[] = [
  {
    id: 'pool_abcd_vault',
    name: 'ABCD Protocol Vault',
    token: 'ABCD',
    apy: 24.5,
    lockPeriodDays: 30,
    totalStaked: 1450000,
    userStaked: 5000,
    userRewards: 122.5,
    status: 'Active',
  },
  {
    id: 'pool_usdt_flex',
    name: 'USDT Flexible Staking',
    token: 'USDT',
    apy: 12.8,
    lockPeriodDays: 0,
    totalStaked: 850000,
    userStaked: 1000,
    userRewards: 32.0,
    status: 'Active',
  },
  {
    id: 'pool_bnb_node',
    name: 'BNB Node Multiplier',
    token: 'BNB',
    apy: 18.2,
    lockPeriodDays: 90,
    totalStaked: 4200,
    userStaked: 2.5,
    userRewards: 0.11,
    status: 'Active',
  },
];

export const StakingPools: React.FC = () => {
  const { shortAddress } = useWallet();
  const [pools, setPools] = useState<StakingPool[]>(INITIAL_POOLS);
  const [stakeModalPool, setStakeModalPool] = useState<StakingPool | null>(null);
  const [stakeAmount, setStakeAmount] = useState('100');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleConfirmStake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stakeModalPool) return;
    const amt = parseFloat(stakeAmount) || 0;

    setPools((prev) =>
      prev.map((p) =>
        p.id === stakeModalPool.id
          ? { ...p, userStaked: p.userStaked + amt, totalStaked: p.totalStaked + amt }
          : p
      )
    );

    setActionSuccess(`Successfully staked ${amt} ${stakeModalPool.token} in ${stakeModalPool.name}!`);
    setStakeModalPool(null);
    setStakeAmount('100');
  };

  const handleClaimRewards = (poolId: string) => {
    setPools((prev) =>
      prev.map((p) => (p.id === poolId ? { ...p, userRewards: 0 } : p))
    );
    setActionSuccess('Claimed staking rewards into wallet!');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-2">
              <Zap className="w-3.5 h-3.5" />
              <span>High Yield Proof-of-Stake Protocol</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              ABCDeFi Staking Vaults & Pools
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl">
              Stake $ABCD, USDT, and BNB to earn automated compound yield and protocol fee distribution dividends.
            </p>
          </div>
        </div>

        {actionSuccess && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{actionSuccess}</span>
          </div>
        )}
      </div>

      {/* Pools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pools.map((pool) => (
          <div
            key={pool.id}
            className="glass-panel rounded-2xl border border-slate-800 bg-slate-900/90 p-6 flex flex-col justify-between space-y-4 shadow-xl"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{pool.token} Vault</span>
                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {pool.apy}% APY
                </span>
              </div>

              <h3 className="text-lg font-extrabold text-white mt-2">{pool.name}</h3>

              <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Lock Period:</span>
                  <span className="text-white font-bold">{pool.lockPeriodDays === 0 ? 'Flexible' : `${pool.lockPeriodDays} Days`}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Total Staked:</span>
                  <span className="text-white font-bold">{pool.totalStaked.toLocaleString()} {pool.token}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>My Stake:</span>
                  <span className="text-emerald-400 font-bold">{pool.userStaked.toLocaleString()} {pool.token}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Unclaimed Rewards:</span>
                  <span className="text-amber-400 font-bold">{pool.userRewards} {pool.token}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setStakeModalPool(pool)}
                className="w-1/2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer shadow-lg shadow-emerald-600/20"
              >
                Stake {pool.token}
              </button>
              <button
                onClick={() => handleClaimRewards(pool.id)}
                disabled={pool.userRewards === 0}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition cursor-pointer disabled:opacity-40"
              >
                Claim
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Stake Modal */}
      {stakeModalPool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel max-w-md w-full p-6 rounded-3xl border border-slate-800 bg-slate-900 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-400" />
              Stake into {stakeModalPool.name}
            </h3>

            <form onSubmit={handleConfirmStake} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Amount ({stakeModalPool.token})</label>
                <input
                  type="number"
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div>Estimated Annual Earnings: <span className="text-emerald-400 font-bold">{((parseFloat(stakeAmount) || 0) * (stakeModalPool.apy / 100)).toFixed(2)} {stakeModalPool.token}</span></div>
                <div>Lock Duration: <span className="text-white font-bold">{stakeModalPool.lockPeriodDays} Days</span></div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStakeModalPool(null)}
                  className="w-1/2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition"
                >
                  Confirm Stake
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StakingPools;
