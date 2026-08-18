import React, { useState, useEffect } from 'react';
import {
  Activity,
  ShieldCheck,
  Wallet,
  PieChart as PieIcon,
  TrendingUp,
  Award,
  Users,
  Flame,
  Globe,
  MapPin,
  Clock,
  Zap,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Bot,
  Sliders,
  DollarSign,
  ArrowUpRight,
  Sparkles,
  Layers,
  ChevronRight,
  Lock,
  PauseCircle,
  PlusCircle,
  Download,
  UserCheck,
  UserX,
  Share2,
  RefreshCw,
  Landmark,
  Coins,
  Gift,
  CreditCard,
  ArrowRight,
  Database,
  Star,
  Image as ImageIcon
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

import Web3ActionModal, { Web3ActionModalProps } from './Web3ActionModal';
import AssetQuickActionModal from './AssetQuickActionModal';

interface NextGenProtocolDashboardProps {
  userAddress?: string;
  onNavigateTab?: (tab: string) => void;
}

const PORTFOLIO_ALLOCATION = [
  { name: 'Wallet Balance', value: 32, color: '#10b981' },
  { name: 'Staking Pools', value: 24, color: '#6366f1' },
  { name: 'Active Loans', value: 18, color: '#f59e0b' },
  { name: 'NFT Holdings', value: 14, color: '#ec4899' },
  { name: 'Vesting Vaults', value: 8, color: '#06b6d4' },
  { name: 'Treasury Buffer', value: 4, color: '#8b5cf6' },
];

const PERFORMANCE_TRENDS = [
  { time: '00:00', tvl: 17.2, price: 1.15, volume: 1.2 },
  { time: '04:00', tvl: 17.5, price: 1.18, volume: 1.5 },
  { time: '08:00', tvl: 17.8, price: 1.21, volume: 1.8 },
  { time: '12:00', tvl: 18.0, price: 1.22, volume: 2.1 },
  { time: '16:00', tvl: 18.1, price: 1.24, volume: 2.4 },
  { time: '20:00', tvl: 18.2, price: 1.25, volume: 2.8 },
];

const INITIAL_LIVE_FEED = [
  { id: 'tx-1', time: '10:41', user: 'Alice', action: 'borrowed', amount: '$4,000', status: 'Confirmed', icon: '💳' },
  { id: 'tx-2', time: '10:39', user: 'Bob', action: 'repaid EMI', amount: '$250', status: 'Confirmed', icon: '✅' },
  { id: 'tx-3', time: '10:37', user: 'Charlie', action: 'minted Asia NFT', amount: '#ASIA-0881', status: 'Confirmed', icon: '🌏' },
  { id: 'tx-4', time: '10:34', user: 'Treasury', action: 'received Interest', amount: '$130', status: 'Confirmed', icon: '🏦' },
];

const LEGION_MAP_DATA = {
  World: { name: 'Planet Earth Ecosystem', nfts: '1,000 Total NFTs', franchise: 'Global Guild', owner: 'Multi-Sig DAO' },
  Asia: { name: 'Asia Continent Realm', nfts: '400 NFTs', franchise: 'Eastern Syndicate', owner: '0x90F7...b906' },
  India: { name: 'India Country Hub', nfts: '120 NFTs', franchise: 'Bharat Web3 Guild', owner: '0x7099...79C8' },
  Telangana: { name: 'Telangana State Province', nfts: '35 NFTs', franchise: 'DeFi Deccan Collective', owner: '0x3C44...6f13' },
  Hyderabad: { name: 'Hyderabad District Node', nfts: '10 District NFTs', franchise: 'Cyberabad Node #1', owner: '0x7099...79C8', mintDate: 'Jul 28, 2026' },
};

import { useWallet } from '../Context/WalletContext';

export const NextGenProtocolDashboard: React.FC<NextGenProtocolDashboardProps> = ({
  userAddress = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
  onNavigateTab,
}) => {
  const wallet = useWallet();
  const address = wallet.address || userAddress;
  const isKycApproved = wallet.isKycApproved || localStorage.getItem(`kyc_${address}`) === 'approved' || localStorage.getItem('global_kyc_approved') === 'approved';
  const isWalletConnected = wallet.isConnected;
  const isRegistered = isWalletConnected || !!wallet.address;
  const networkName = wallet.networkName || 'BNB Smart Chain (Chain 56)';

  // Live Dynamic State
  const [liveFeed, setLiveFeed] = useState(INITIAL_LIVE_FEED);
  const [activeTimelineStep, setActiveTimelineStep] = useState<number>(4);
  const [selectedMapLevel, setSelectedMapLevel] = useState<'World' | 'Asia' | 'India' | 'Telangana' | 'Hyderabad'>('Hyderabad');
  const [adminMsg, setAdminMsg] = useState<string>('');

  // Live Dynamic Metric States
  const [walletAbcd, setWalletAbcd] = useState<number>(1250);
  const [burnPoolAbcd, setBurnPoolAbcd] = useState<number>(12500);
  const [claimableRewardsAbcd, setClaimableRewardsAbcd] = useState<number>(235);
  const [nftCount, setNftCount] = useState<number>(26);
  const [treasuryUsdc, setTreasuryUsdc] = useState<number>(3400000);
  const [activeLoanDebtUsd, setActiveLoanDebtUsd] = useState<number>(8400);

  // Web3 Action Modal State
  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    title: string;
    subtitle: string;
    contractName: string;
    methodName: string;
    amountLabel: string;
    amountValue: string;
    params: { label: string; value: string }[];
    icon: string;
    onExecute: () => Promise<void> | void;
    onSuccessMutation: () => void;
  }>({
    isOpen: false,
    title: '',
    subtitle: '',
    contractName: '',
    methodName: '',
    amountLabel: '',
    amountValue: '',
    params: [],
    icon: '⚡',
    onExecute: () => { },
    onSuccessMutation: () => { },
  });

  // Quick Action Modal State for Portfolio Tokens
  const [quickAssetModal, setQuickAssetModal] = useState<{
    isOpen: boolean;
    asset: { symbol: string; name: string; balance: string; value: string; color: string } | null;
  }>({
    isOpen: false,
    asset: null,
  });

  // Action Triggers for Workflow Examples
  const triggerExecuteBurn = () => {
    setActionModal({
      isOpen: true,
      title: 'Execute Deflationary Token Burn',
      subtitle: 'Burn accumulated ABCD tokens from protocol burn pool',
      contractName: 'TreasuryVault',
      methodName: 'executeBurn',
      amountLabel: 'Burn Pool Tokens',
      amountValue: `${burnPoolAbcd.toLocaleString()} ABCD`,
      params: [
        { label: 'Burn Pool Target', value: '0x000000000000000000000000000000000000dEaD' },
        { label: 'New Total Supply', value: '99,987,500 ABCD' },
      ],
      icon: '🔥',
      onExecute: async () => {
        await new Promise((r) => setTimeout(r, 1000));
      },
      onSuccessMutation: () => {
        setBurnPoolAbcd(0);
        setAdminMsg(`Deflationary Burn Completed! Burned ${burnPoolAbcd.toLocaleString()} ABCD on-chain.`);
      },
    });
  };

  const triggerClaimRewards = () => {
    setActionModal({
      isOpen: true,
      title: 'Claim Staking & Protocol Yield Rewards',
      subtitle: 'Transfer accumulated yield rewards to connected wallet',
      contractName: 'StakingPoolV2',
      methodName: 'claimReward',
      amountLabel: 'Claimable Yield',
      amountValue: `${claimableRewardsAbcd.toLocaleString()} ABCD`,
      params: [
        { label: 'Beneficiary Wallet', value: userAddress },
        { label: 'Yield APY Boost', value: '+14.2%' },
      ],
      icon: '🎁',
      onExecute: async () => {
        await new Promise((r) => setTimeout(r, 1000));
      },
      onSuccessMutation: () => {
        setWalletAbcd((prev) => prev + claimableRewardsAbcd);
        setClaimableRewardsAbcd(0);
        setAdminMsg(`Successfully claimed ${claimableRewardsAbcd} ABCD to wallet!`);
      },
    });
  };

  const triggerMintLegionNFT = () => {
    setActionModal({
      isOpen: true,
      title: 'Mint Hyderabad District Legion NFT',
      subtitle: 'Upload metadata to IPFS & mint 4-Tier Territory NFT',
      contractName: 'LegionNFT',
      methodName: 'mintTerritoryNFT',
      amountLabel: 'Mint Fee',
      amountValue: '0.05 ETH',
      params: [
        { label: 'Territory Level', value: 'District (Level 4)' },
        { label: 'Metadata IPFS', value: 'ipfs://QmX9z7a...hyderabad' },
      ],
      icon: '🌏',
      onExecute: async () => {
        await new Promise((r) => setTimeout(r, 1000));
      },
      onSuccessMutation: () => {
        setNftCount((prev) => prev + 1);
        setAdminMsg('Legion NFT #HYD-102 minted successfully and added to collection!');
      },
    });
  };

  // Auto add simulated transactions to feed
  useEffect(() => {
    const interval = setInterval(() => {
      const users = ['Diana', 'Evan', 'Fiona', 'George', 'Hana'];
      const actions = [
        { action: 'staked ABCD', amount: '1,500 ABCD', icon: '🥩' },
        { action: 'claimed yield', amount: '$85 USDC', icon: '🎁' },
        { action: 'opened loan', amount: '$2,500', icon: '💳' },
        { action: 'swapped NFT', amount: '#BARTER-102', icon: '🔄' },
      ];
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const randomAct = actions[Math.floor(Math.random() * actions.length)];
      const now = new Date();
      const timeStr = `${now.getHours()}:${now.getMinutes() < 10 ? '0' : ''}${now.getMinutes()}`;

      const newTx = {
        id: `tx-${Date.now()}`,
        time: timeStr,
        user: randomUser,
        action: randomAct.action,
        amount: randomAct.amount,
        status: 'Confirmed',
        icon: randomAct.icon,
      };

      setLiveFeed((prev) => [newTx, ...prev.slice(0, 5)]);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const handleAdminAction = (actionName: string) => {
    setActionModal({
      isOpen: true,
      title: `Execute ${actionName}`,
      subtitle: `Protocol Smart Contract Governance Invocation for ${actionName}`,
      contractName: 'AdminGovernanceHub',
      methodName: actionName.replace(/\s+/g, ''),
      amountLabel: 'Governance Stake / Fee',
      amountValue: '0.00 ETH',
      params: [
        { label: 'Executor Role', value: 'Admin / Franchise Master' },
        { label: 'Target Action', value: actionName },
        { label: 'Execution Network', value: 'Ethereum Sepolia Mainnet' },
      ],
      icon: '🛡️',
      onExecute: async () => {
        await new Promise((r) => setTimeout(r, 1000));
      },
      onSuccessMutation: () => {
        setAdminMsg(`Successfully executed governance command "${actionName}" on-chain!`);
      },
    });
  };

  const [activeRole, setActiveRole] = useState<'client' | 'admin' | 'franchise'>('client');

  return (
    <div className="space-y-6 font-sans antialiased text-slate-100">

      {/* 1. TOP PROTOCOL ROLE SWITCHER & STATUS BAR */}
      <div className="bg-slate-900/90 backdrop-blur-xl border border-indigo-500/25 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/30 p-0.5">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Activity className="w-6 h-6 text-emerald-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Protocol Status: Healthy
                </span>
                <span className="text-xs text-slate-400 font-mono font-semibold">v2.4.1 Mainnet-Ready</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-indigo-200">
                ABCDeFi Web3 Financial Operating System
              </h1>
            </div>
          </div>

        </div>

        {/* METRICS QUICK STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Total Staked</div>
            <div className="text-sm font-black text-emerald-400 mt-0.5">$12,450,000</div>
          </div>
          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Active Debt Volume</div>
            <div className="text-sm font-black text-emerald-400 mt-0.5">$18,200,000</div>
          </div>
          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Online Users</div>
            <div className="text-sm font-black text-amber-400 mt-0.5">1,245 Live</div>
          </div>
          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Protocol Version</div>
            <div className="text-sm font-black text-cyan-400 mt-0.5">v2.4.1</div>
          </div>
        </div>
      </div>



      {/* 2. THREE-COLUMN INITIAL DASHBOARD CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
        {/* Column 1: Identity Verification Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800/85 pb-3">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Identity Verification
            </h3>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-lg font-bold">Secure</span>
          </div>
          
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Wallet</span>
              <span className="font-mono text-white bg-slate-950 px-2 py-1 rounded border border-slate-800/80">{address.substring(0, 6)}...{address.substring(address.length - 4)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Email</span>
              <span className="font-bold text-emerald-400 flex items-center gap-1">Verified ✅</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">KYC Status</span>
              <span className="font-bold text-emerald-400 flex items-center gap-1">Approved ✅</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">AML Screen</span>
              <span className="font-bold text-emerald-400 flex items-center gap-1">Passed ✅</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Network</span>
              <span className="font-bold text-slate-200">{networkName}</span>
            </div>
          </div>
        </div>

        {/* Column 2: Wallet Details Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800/85 pb-3">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-400" /> Wallet Balance
            </h3>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-lg font-bold">MetaMask</span>
          </div>
          
          <div className="space-y-3.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Status</span>
              <span className="font-bold text-emerald-400 flex items-center gap-1">Connected ✅</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Address</span>
              <span className="font-mono text-slate-300">{address.substring(0, 10)}...{address.substring(address.length - 8)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Network</span>
              <span className="font-bold text-slate-200">BNB Smart Chain</span>
            </div>
            <div className="border-t border-slate-800/80 pt-2 flex justify-between items-end">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Crypto Assets</span>
                <span className="text-base font-black text-white">2.85 BNB</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Protocol Balance</span>
                <span className="text-base font-black text-emerald-400">{walletAbcd.toLocaleString()} ABCD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Verification Checklist */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800/85 pb-3">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" /> Platform Security Pipeline
            </h3>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-lg font-bold">100% Verified</span>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800/60">
              <span className="text-slate-300 font-bold">Registration</span>
              <span className="text-emerald-400 font-black flex items-center gap-1">Completed ✅</span>
            </div>
            <div className="flex items-center justify-between text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800/60">
              <span className="text-slate-300 font-bold">Wallet</span>
              <span className="text-emerald-400 font-black flex items-center gap-1">Connected ✅</span>
            </div>
            <div className="flex items-center justify-between text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800/60">
              <span className="text-slate-300 font-bold">KYC</span>
              <span className="text-emerald-400 font-black flex items-center gap-1">Approved ✅</span>
            </div>
            <div className="flex items-center justify-between text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800/60">
              <span className="text-slate-300 font-bold">Platform</span>
              <span className="text-emerald-400 font-black flex items-center gap-1">Unlocked ✅</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. FINANCE CARDS GRID (6 CARDS) */}
      <div className="space-y-3">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-sans">
          💰 Protocol Capital & Lending Financials
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 font-sans">
          {/* Card 1: Portfolio Value */}
          <div className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-4.5 space-y-1.5 shadow-xl transition duration-350">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Portfolio</span>
            <div className="text-2xl font-black text-white">$25,000</div>
            <span className="text-[9px] text-emerald-400 font-bold block">+8.25% Volatility</span>
          </div>

          {/* Card 2: Borrowed */}
          <div className="bg-slate-900 border border-slate-800 hover:border-rose-500/40 rounded-2xl p-4.5 space-y-1.5 shadow-xl transition duration-350">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Borrowed</span>
            <div className="text-2xl font-black text-rose-400">$8,000</div>
            <span className="text-[9px] text-slate-400 block">LTV: 64% Limit</span>
          </div>

          {/* Card 3: Lent */}
          <div className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-4.5 space-y-1.5 shadow-xl transition duration-350">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Lent</span>
            <div className="text-2xl font-black text-indigo-400">$15,000</div>
            <span className="text-[9px] text-emerald-400 font-bold block">10.5% APY Margin</span>
          </div>

          {/* Card 4: Interest Earned */}
          <div className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-4.5 space-y-1.5 shadow-xl transition duration-350">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Interest Earned</span>
            <div className="text-2xl font-black text-cyan-400">$950</div>
            <span className="text-[9px] text-slate-400 block">Payout: Fortnightly</span>
          </div>

          {/* Card 5: EMI Due */}
          <div className="bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-4.5 space-y-1.5 shadow-xl transition duration-350">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">EMI Due</span>
            <div className="text-2xl font-black text-amber-400">15 Aug</div>
            <span className="text-[9px] text-amber-450/80 font-bold block">3 Days Remaining</span>
          </div>

          {/* Card 6: Health Factor */}
          <div className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-4.5 space-y-1.5 shadow-xl transition duration-350">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Health Factor</span>
            <div className="text-2xl font-black text-emerald-400">1.82</div>
            <span className="text-[9px] text-emerald-400 font-bold block">Safe Level ✓</span>
          </div>
        </div>
      </div>

      {/* 4. QUICK ACTIONS PANEL */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl font-sans">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-400 animate-pulse" /> Operational Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            onClick={() => onNavigateTab?.('borrow')}
            className="p-4 bg-slate-950 hover:bg-emerald-600/10 border border-slate-800/80 hover:border-emerald-500 text-xs font-black rounded-2xl transition cursor-pointer text-center space-y-1.5"
          >
            <Coins className="w-5 h-5 text-emerald-400 mx-auto" />
            <div className="text-slate-200">Borrow</div>
          </button>
          <button
            onClick={() => onNavigateTab?.('view-all-loans')}
            className="p-4 bg-slate-950 hover:bg-indigo-600/10 border border-slate-800/80 hover:border-indigo-500 text-xs font-black rounded-2xl transition cursor-pointer text-center space-y-1.5"
          >
            <DollarSign className="w-5 h-5 text-indigo-400 mx-auto" />
            <div className="text-slate-200">Lend</div>
          </button>
          <button
            onClick={() => onNavigateTab?.('ico')}
            className="p-4 bg-slate-950 hover:bg-amber-600/10 border border-slate-800/80 hover:border-amber-500 text-xs font-black rounded-2xl transition cursor-pointer text-center space-y-1.5"
          >
            <Coins className="w-5 h-5 text-amber-400 mx-auto" />
            <div className="text-slate-200">ICO</div>
          </button>
          <button
            onClick={() => onNavigateTab?.('nft-ecosystem')}
            className="p-4 bg-slate-950 hover:bg-pink-600/10 border border-slate-800/80 hover:border-pink-500 text-xs font-black rounded-2xl transition cursor-pointer text-center space-y-1.5"
          >
            <ImageIcon className="w-5 h-5 text-pink-400 mx-auto" />
            <div className="text-slate-200">Franchise NFTs</div>
          </button>
          <button
            onClick={() => onNavigateTab?.('emi')}
            className="p-4 bg-slate-950 hover:bg-cyan-600/10 border border-slate-800/80 hover:border-cyan-500 text-xs font-black rounded-2xl transition cursor-pointer text-center space-y-1.5"
          >
            <CreditCard className="w-5 h-5 text-cyan-400 mx-auto" />
            <div className="text-slate-200">Repay EMI</div>
          </button>
          <button
            onClick={triggerClaimRewards}
            className="p-4 bg-slate-950 hover:bg-purple-600/10 border border-slate-800/80 hover:border-purple-500 text-xs font-black rounded-2xl transition cursor-pointer text-center space-y-1.5"
          >
            <Gift className="w-5 h-5 text-purple-400 mx-auto" />
            <div className="text-slate-200">Claim Rewards</div>
          </button>
        </div>
      </div>





      {/* 7. ADMIN QUICK ACTIONS HUB & REVENUE DASHBOARD (ONLY IN ADMIN/FRANCHISE MODE) */}
      {activeRole !== 'client' && (
        <div className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 space-y-4 shadow-xl font-mono">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-400" /> Admin & Franchise Operational Quick Actions
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">One-click smart contract governance and protocol maintenance triggers.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
            <button
              onClick={() => handleAdminAction('Approve KYC')}
              className="p-3 bg-slate-950 hover:bg-emerald-600/20 border border-slate-800 hover:border-emerald-500 text-xs font-bold rounded-2xl transition cursor-pointer text-center space-y-1"
            >
              <UserCheck className="w-4 h-4 text-emerald-400 mx-auto" />
              <div>Approve KYC</div>
            </button>

            <button
              onClick={() => handleAdminAction('Freeze Account')}
              className="p-3 bg-slate-950 hover:bg-rose-600/20 border border-slate-800 hover:border-rose-500 text-xs font-bold rounded-2xl transition cursor-pointer text-center space-y-1"
            >
              <UserX className="w-4 h-4 text-rose-400 mx-auto" />
              <div>Freeze User</div>
            </button>

            <button
              onClick={triggerMintLegionNFT}
              className="p-3 bg-slate-950 hover:bg-pink-600/20 border border-slate-800 hover:border-pink-500 text-xs font-bold rounded-2xl transition cursor-pointer text-center space-y-1"
            >
              <PlusCircle className="w-4 h-4 text-pink-400 mx-auto" />
              <div>Mint NFT</div>
            </button>

            <button
              onClick={() => handleAdminAction('Approve Borrow Loan')}
              className="p-3 bg-slate-950 hover:bg-indigo-600/20 border border-slate-800 hover:border-indigo-500 text-xs font-bold rounded-2xl transition cursor-pointer text-center space-y-1"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400 mx-auto" />
              <div>Approve Loan</div>
            </button>

            <button
              onClick={() => handleAdminAction('Toggle Vault Emergency Pause')}
              className="p-3 bg-slate-950 hover:bg-amber-600/20 border border-slate-800 hover:border-amber-500 text-xs font-bold rounded-2xl transition cursor-pointer text-center space-y-1"
            >
              <PauseCircle className="w-4 h-4 text-amber-400 mx-auto" />
              <div>Pause Vault</div>
            </button>

            <button
              onClick={() => handleAdminAction('Mint Protocol Tokens')}
              className="p-3 bg-slate-950 hover:bg-teal-600/20 border border-slate-800 hover:border-teal-500 text-xs font-bold rounded-2xl transition cursor-pointer text-center space-y-1"
            >
              <Coins className="w-4 h-4 text-teal-400 mx-auto" />
              <div>Mint Tokens</div>
            </button>

            <button
              onClick={() => handleAdminAction('Upload Metadata to IPFS')}
              className="p-3 bg-slate-950 hover:bg-cyan-600/20 border border-slate-800 hover:border-cyan-500 text-xs font-bold rounded-2xl transition cursor-pointer text-center space-y-1"
            >
              <Layers className="w-4 h-4 text-cyan-400 mx-auto" />
              <div>Upload Metadata</div>
            </button>

            <button
              onClick={() => handleAdminAction('Generate Full Protocol Audit Report')}
              className="p-3 bg-slate-950 hover:bg-purple-600/20 border border-slate-800 hover:border-purple-500 text-xs font-bold rounded-2xl transition cursor-pointer text-center space-y-1"
            >
              <Download className="w-4 h-4 text-purple-400 mx-auto" />
              <div>Generate Report</div>
            </button>
          </div>
        </div>
      )}

      {/* UNIVERSAL END-TO-END WEB3 ACTION WORKFLOW MODAL */}
      <Web3ActionModal
        {...actionModal}
        onClose={() => setActionModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* PORTFOLIO ASSET QUICK-ACTION MODAL */}
      <AssetQuickActionModal
        isOpen={quickAssetModal.isOpen}
        asset={quickAssetModal.asset}
        onClose={() => setQuickAssetModal((prev) => ({ ...prev, isOpen: false }))}
        onActionComplete={(action, amount, symbol) => {
          setAdminMsg(`Executed ${action.toUpperCase()} of ${amount} ${symbol} on-chain successfully!`);
        }}
      />
    </div>
  );
};

export default NextGenProtocolDashboard;

