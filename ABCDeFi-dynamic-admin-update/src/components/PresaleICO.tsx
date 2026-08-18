import React, { useState, useEffect } from 'react';
import { useWallet } from '../Context/WalletContext';
import { PresaleStats } from '../types';
import {
  Sparkles,
  DollarSign,
  Gift,
  Clock,
  ShieldCheck,
  Zap,
  ArrowRight,
  TrendingUp,
  Award,
} from 'lucide-react';

export const PresaleICO: React.FC = () => {
  const { shortAddress, balances, updateBalances } = useWallet();
  const [stats, setStats] = useState<PresaleStats | null>(null);
  const [usdInput, setUsdInput] = useState('250');
  const [buying, setBuying] = useState(false);
  const [buySuccessMsg, setBuySuccessMsg] = useState<string | null>(null);

  const fetchPresaleStats = async () => {
    try {
      const res = await fetch(`/api/presale/stats?wallet=${shortAddress}`);
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (e) {
      console.error('Error fetching presale stats:', e);
    }
  };

  useEffect(() => {
    fetchPresaleStats();
  }, [shortAddress]);

  const numUsd = Number(usdInput) || 0;
  const currentPrice = stats?.currentPriceUsd || 0.01;
  const baseTokensCalculated = numUsd / currentPrice;

  let bonusPct = 0;
  if (baseTokensCalculated >= 10000000) bonusPct = 0.03;
  if (baseTokensCalculated >= 50000000) bonusPct = 0.05;

  const bonusTokensCalculated = baseTokensCalculated * bonusPct;
  const totalTokensCalculated = baseTokensCalculated + bonusTokensCalculated;

  const handleBuyTokens = async (e: React.FormEvent) => {
    e.preventDefault();
    if (numUsd <= 0) return;

    setBuying(true);
    setBuySuccessMsg(null);

    try {
      const res = await fetch('/api/presale/buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet: shortAddress, usdAmount: numUsd }),
      });

      const data = await res.json();
      if (data.success) {
        updateBalances({
          ABCD: data.purchase.totalReceived,
          USDT: -numUsd,
        });
        setBuySuccessMsg(
          `Success! Purchased ${data.purchase.totalReceived.toLocaleString()} ABCD tokens (including ${data.purchase.bonusTokens.toLocaleString()} bonus tokens).`
        );
        fetchPresaleStats();
      }
    } catch (err: any) {
      console.error('Error buying tokens:', err);
    } finally {
      setBuying(false);
    }
  };

  const percentRaised = stats ? Math.min(100, (stats.raisedUsd / stats.targetUsd) * 100) : 36.8;

  return (
    <div className="space-y-8 pb-12">
      {/* Presale Hero Card */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-8 border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Official ABCD Token Launchpad — Stage 2</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Invest Early in the{' '}
              <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 bg-clip-text text-transparent">
                ABCD Token Presale
              </span>
            </h1>

            <p className="text-slate-300 text-sm leading-relaxed max-w-xl">
              Powering the next-generation collateralized lending ecosystem on BNB Smart Chain. Stake for high yield, participate in P2P loan syndication, and govern the treasury.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Current Stage Price</span>
                <span className="text-base font-bold text-amber-400">$0.010 USD</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Next Stage Price</span>
                <span className="text-base font-bold text-slate-300">$0.015 USD</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Exchange Listing Target</span>
                <span className="text-base font-bold text-emerald-400">$0.030 USD</span>
              </div>
            </div>
          </div>

          {/* Raised Progress Widget */}
          <div className="lg:col-span-5 glass-card p-6 rounded-2xl border border-slate-800 space-y-4 bg-slate-900/90">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Presale Stage 2 Progress</span>
              <span className="font-bold text-amber-400 font-mono">{percentRaised.toFixed(1)}% Completed</span>
            </div>

            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-1000"
                style={{ width: `${percentRaised}%` }}
              />
            </div>

            <div className="flex justify-between text-xs font-mono">
              <div>
                <span className="text-slate-400 block text-[10px]">Total Raised</span>
                <span className="text-white font-bold">${(stats?.raisedUsd || 1842500).toLocaleString()} USD</span>
              </div>

              <div className="text-right">
                <span className="text-slate-400 block text-[10px]">Target Hard Cap</span>
                <span className="text-slate-300 font-bold">${(stats?.targetUsd || 5000000).toLocaleString()} USD</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 text-xs text-slate-300 flex items-center justify-between border border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Stage 2 Closes In:</span>
              </div>
              <span className="font-mono font-bold text-amber-400">08d : 14h : 22m</span>
            </div>
          </div>
        </div>
      </div>

      {/* Buy Tokens & Calculator Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              Purchase ABCD Tokens
            </h2>
            <span className="text-xs text-slate-400">Accepting USDT, USDC, BNB</span>
          </div>

          {buySuccessMsg && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
              {buySuccessMsg}
            </div>
          )}

          <form onSubmit={handleBuyTokens} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Enter Investment Amount (USD)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={usdInput}
                  onChange={(e) => setUsdInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white font-mono focus:border-amber-500 focus:outline-none"
                  placeholder="e.g. 500"
                  required
                />
                <span className="absolute right-4 top-3 text-xs font-bold text-amber-400">USD</span>
              </div>
            </div>

            {/* Quick Amount Buttons */}
            <div className="flex gap-2">
              {[100, 250, 500, 1000, 5000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setUsdInput(amt.toString())}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 hover:text-amber-400 hover:border-amber-500/40 transition"
                >
                  ${amt}
                </button>
              ))}
            </div>

            {/* Token Calculation Output */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Base Tokens:</span>
                <span className="text-white font-bold">{baseTokensCalculated.toLocaleString()} ABCD</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Volume Tier Bonus ({(bonusPct * 100).toFixed(0)}%):</span>
                <span className="text-amber-400 font-bold">+{bonusTokensCalculated.toLocaleString()} ABCD</span>
              </div>

              <div className="flex justify-between py-1 pt-2">
                <span className="text-slate-200 font-sans font-bold">Total Tokens You Receive:</span>
                <span className="text-emerald-400 font-bold text-base">
                  {totalTokensCalculated.toLocaleString()} ABCD
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={buying || numUsd <= 0}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 text-slate-950 font-bold text-sm hover:opacity-90 transition shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {buying ? 'Processing Smart Contract Purchase...' : 'Buy ABCD Tokens Now'}
            </button>
          </form>
        </div>

        {/* User Presale Allocation & Vesting Vault */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-5 bg-slate-900/90">
            <h3 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-800">
              <Award className="w-5 h-5 text-amber-400" />
              Your Presale Allocation & Vesting
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Your Purchased Presale Tokens</span>
                <span className="text-xl font-bold text-emerald-400 font-mono">
                  {(stats?.userAlloc?.totalTokens || 125000).toLocaleString()} ABCD
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Accumulated Volume Bonus</span>
                <span className="text-lg font-bold text-amber-400 font-mono">
                  +{(stats?.userAlloc?.bonusTokens || 3750).toLocaleString()} ABCD
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-slate-300">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                  <Clock className="w-4 h-4" />
                  <span>Vesting Vault Schedule (`TokenVesting.sol`)</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  • 20% Unlocked at Token Generation Event (TGE)<br />
                  • 80% Linear monthly vesting over 6 months<br />
                  • Fully claimable directly to your wallet on TGE date.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PresaleICO;
