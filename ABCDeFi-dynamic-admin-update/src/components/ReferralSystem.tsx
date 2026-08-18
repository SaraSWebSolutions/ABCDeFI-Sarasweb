import React, { useState } from 'react';
import {
  Users,
  Copy,
  Check,
  Share2,
  Gift,
  Coins,
  TrendingUp,
  Award,
  ExternalLink,
  Zap,
  ShieldCheck,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface ReferredUser {
  address: string;
  joinedDate: string;
  tier: 1 | 2 | 3;
  volumeInvested: string;
  commissionEarned: string;
  status: 'Active' | 'Pending';
}

export const ReferralSystem: React.FC = () => {
  const [walletAddress] = useState<string>('0x70997970C51812dc3A010C7d01b50e0d17dc79C8');
  const [copied, setCopied] = useState<boolean>(false);
  const [isClaiming, setIsClaiming] = useState<boolean>(false);
  const [unclaimedRewards, setUnclaimedRewards] = useState<number>(4500); // 4,500 ABCD tokens
  const [claimedTotal, setClaimedTotal] = useState<number>(12500); // 12,500 ABCD tokens

  const referralCode = `REF-${walletAddress.slice(2, 8).toUpperCase()}`;
  const referralLink = `https://abcdefi.com/presale?ref=${referralCode}`;

  const [referredUsers, setReferredUsers] = useState<ReferredUser[]>([
    {
      address: '0x3C44...96BC',
      joinedDate: '2026-07-28',
      tier: 1,
      volumeInvested: '50,000 ABCD',
      commissionEarned: '2,500 ABCD',
      status: 'Active',
    },
    {
      address: '0x90F7...b906',
      joinedDate: '2026-07-25',
      tier: 1,
      volumeInvested: '30,000 ABCD',
      commissionEarned: '1,500 ABCD',
      status: 'Active',
    },
    {
      address: '0x15d3...A65E',
      joinedDate: '2026-07-22',
      tier: 2,
      volumeInvested: '25,000 ABCD',
      commissionEarned: '500 ABCD',
      status: 'Active',
    },
    {
      address: '0x9965...A4dc',
      joinedDate: '2026-07-20',
      tier: 3,
      volumeInvested: '10,000 ABCD',
      commissionEarned: '100 ABCD',
      status: 'Active',
    },
  ]);

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleClaimRewards = () => {
    if (unclaimedRewards === 0) return;
    setIsClaiming(true);
    setTimeout(() => {
      setClaimedTotal((prev) => prev + unclaimedRewards);
      setUnclaimedRewards(0);
      setIsClaiming(false);
    }, 1500);
  };

  return (
    <div className="space-y-6 font-mono">
      {/* HEADER HERO */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-2">
              <Gift className="w-3.5 h-3.5" /> Refer & Earn Rewards Protocol
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <Users className="w-7 h-7 text-emerald-400" />
              ABCDeFi Referral Engine
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Invite friends to buy presale tokens or stake in protocol pools. Earn up to 5% instant crypto commissions!
            </p>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-black flex items-center gap-2 shrink-0">
            <Sparkles className="w-4 h-4 text-emerald-400" /> Live Commission Active
          </div>
        </div>

        {/* REFERRAL LINK BOX */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 pt-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Your Personal Shareable Referral Link</span>
            <span className="text-emerald-400 font-mono">Code: {referralCode}</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2">
            <input
              type="text"
              readOnly
              value={referralLink}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-emerald-300 font-mono focus:outline-none"
            />

            <button
              onClick={handleCopy}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-emerald-500/20"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-white" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy Link
                </>
              )}
            </button>
          </div>

          {/* SOCIAL SHARE BUTTONS */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Share via:</span>
            <a
              href={`https://twitter.com/intent/tweet?text=Join%20ABCDeFi%20Presale%20using%20my%20referral%20code%20${referralCode}&url=${encodeURIComponent(referralLink)}`}
              target="_blank"
              rel="noreferrer"
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-3 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
            >
              <Share2 className="w-3 h-3 text-cyan-400" /> X (Twitter)
            </a>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=Join%20ABCDeFi%20Presale`}
              target="_blank"
              rel="noreferrer"
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-3 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
            >
              <Share2 className="w-3 h-3 text-blue-400" /> Telegram
            </a>
            <a
              href={`https://api.whatsapp.com/send?text=Join%20ABCDeFi%20Presale%20using%20my%20link%20${encodeURIComponent(referralLink)}`}
              target="_blank"
              rel="noreferrer"
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-3 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
            >
              <Share2 className="w-3 h-3 text-emerald-400" /> WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* METRICS & CLAIM CARD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* STAT 1: REFERRED FRIENDS */}
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-2 hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Referred Friends</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">{referredUsers.length}</div>
          <div className="text-[10px] text-slate-500 font-mono">Active Web3 wallets invited</div>
        </div>

        {/* STAT 2: TOTAL COMMISSIONS EARNED */}
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-2 hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Lifetime Earned</span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-amber-300">{(claimedTotal + unclaimedRewards).toLocaleString()} ABCD</div>
          <div className="text-[10px] text-emerald-400 font-mono">{(claimedTotal + unclaimedRewards) * 0.05} USD value</div>
        </div>

        {/* STAT 3: UNCLAIMED COMMISSIONS & CLAIM BUTTON */}
        <div className="bg-gradient-to-br from-emerald-950/40 via-slate-950 to-slate-950 border border-emerald-500/40 rounded-3xl p-5 space-y-3 flex flex-col justify-between ring-1 ring-emerald-500/20">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
            <span>Unclaimed Rewards</span>
            <Gift className="w-4 h-4 text-emerald-400 animate-bounce" />
          </div>
          <div>
            <div className="text-3xl font-black text-emerald-300">{unclaimedRewards.toLocaleString()} ABCD</div>
            <div className="text-[10px] text-slate-400 font-mono">Ready to transfer to wallet</div>
          </div>

          <button
            onClick={handleClaimRewards}
            disabled={unclaimedRewards === 0 || isClaiming}
            className={`w-full py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
              unclaimedRewards === 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : isClaiming
                ? 'bg-slate-800 text-slate-400'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
            }`}
          >
            {isClaiming ? (
              <span>Claiming to Wallet...</span>
            ) : unclaimedRewards === 0 ? (
              <span>All Rewards Claimed</span>
            ) : (
              <>
                <Zap className="w-4 h-4 fill-current" /> Claim {unclaimedRewards.toLocaleString()} ABCD
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3-TIER COMMISSION STRUCTURE */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" /> Multi-Tier Referral Commission Rules
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Automated smart contract payout structure.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* TIER 1 */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400 uppercase text-[10px]">Tier 1 — Direct Invites</span>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded font-black text-xs">5.00%</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              Earn 5% instant commission whenever your direct friends buy presale tokens or stake in pools.
            </p>
          </div>

          {/* TIER 2 */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-400 uppercase text-[10px]">Tier 2 — Secondary Lineage</span>
              <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 rounded font-black text-xs">2.00%</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              Earn 2% passive commission when your friends invite their own network.
            </p>
          </div>

          {/* TIER 3 */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-400 uppercase text-[10px]">Tier 3 — Network Depth</span>
              <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded font-black text-xs">1.00%</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              Earn 1% commission on level-3 referrals plus bonus Reputation NFT credit points.
            </p>
          </div>
        </div>
      </div>

      {/* REFERRED FRIENDS TABLE */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-black text-white uppercase">Referred Friends History ({referredUsers.length})</h3>
          <span className="text-xs text-slate-500">Real-Time Web3 Activity</span>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 px-3">Wallet Address</th>
                <th className="py-2.5 px-3">Joined Date</th>
                <th className="py-2.5 px-3">Tier Level</th>
                <th className="py-2.5 px-3">Volume Invested</th>
                <th className="py-2.5 px-3">Your Commission</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {referredUsers.map((user, idx) => (
                <tr key={idx} className="hover:bg-slate-900/50 transition">
                  <td className="py-3 px-3 font-mono font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    {user.address}
                  </td>
                  <td className="py-3 px-3 text-slate-400 font-mono">{user.joinedDate}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 border border-slate-800 text-amber-400">
                      Tier {user.tier}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-200">{user.volumeInvested}</td>
                  <td className="py-3 px-3 font-mono font-bold text-emerald-400">{user.commissionEarned}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {user.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReferralSystem;
