import React, { useState } from 'react';
import {
  Wallet,
  PieChart,
  ArrowDownToLine,
  ArrowUpFromLine,
  Coins,
  RefreshCcw,
  CalendarClock,
  History,
  TrendingUp,
  Gift,
  Image as ImageIcon,
  ShoppingCart,
  Tag,
  Repeat,
  Layers,
  Rocket,
  Download,
  Users,
  Bot,
  GraduationCap,
  Award,
  ShieldCheck,
  Bell,
  Settings,
  User,
  Activity
} from 'lucide-react';

// Import existing components that will be embedded in this dashboard
import { PortfolioDashboard } from './PortfolioDashboard';
import { CeFiDashboard } from './CeFiDashboard';
import { TransactionHistory } from './TransactionHistory';
import { NFTEcosystem } from './NFTEcosystem';
import ICOLaunchpad from './ICOLaunchpad';
import { ClaimPortal } from './ClaimPortal';
import { ReferralSystem } from './ReferralSystem';
import { AIFinancialAssistant } from './AIFinancialAssistant';
import { FinancialEducation } from './FinancialEducation';
import { ReputationSystem } from './ReputationSystem';
import { AIGamesDashboard } from './AIGamesDashboard';
import { ProtocolDashboard } from './ProtocolDashboard';
import { ContractInteractDashboard } from './ContractInteractDashboard';
import { MasterProtocolManager } from './MasterProtocolManager';
import { NFTSubModuleManager } from './NFTSubModuleManager';
import { FranchiseSubModuleManager } from './FranchiseSubModuleManager';
import P2PLendingDashboard from './P2PLendingDashboard';
import { Lock, AlertTriangle } from 'lucide-react';

import NextGenProtocolDashboard from './NextGenProtocolDashboard';
import Web3ActionModal from './Web3ActionModal';

export interface UserDashboardProps {
  // Pass down necessary props for ClaimPortal
  schedules: any[];
  selectedAccount: any;
  currentTimestamp: number;
  computeVestedAmount: (sch: any, ts: number) => bigint;
  computeReleasableAmount: (sch: any, ts: number) => bigint;
  onClaim: (scheduleId: string) => void;
  formatUnits: (amt: bigint) => string;
  formatDuration: (sec: number) => string;
  paused: boolean;
}

import { useWallet } from '../Context/WalletContext';
import { useAuth } from '../Context/AuthContext';
import { Web3WalletConnectModal } from './Web3WalletConnectModal';
import { CollateralDepositForm } from './CollateralDepositForm';

export const UserDashboard: React.FC<UserDashboardProps> = (props) => {
  const { selectedAccount } = props;
  const wallet = useWallet();
  const { user } = useAuth();
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [depositSubTab, setDepositSubTab] = useState<'deposit' | 'withdraw'>('deposit');
  const kycStatus = user?.kycStatus === 'approved' || user?.isKycVerified ? 'approved' : (user?.kycStatus || 'pending');
  const [claimableYield, setClaimableYield] = useState<number>(1450.25);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);

  const handleClaimRewardsSubmit = () => {
    triggerUserAction(
      'Claim All Rewards',
      'StakingPoolV2',
      'claimAllRewards',
      `${claimableYield.toLocaleString()} ABCD`,
      '🎁',
      () => {
        setClaimableYield(0);
        setCooldownSeconds(20);
      }
    );
  };

  React.useEffect(() => {
    if (cooldownSeconds > 0) {
      const timer = setTimeout(() => {
        setCooldownSeconds((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (cooldownSeconds === 0 && claimableYield === 0) {
      setClaimableYield(1450.25);
    }
  }, [cooldownSeconds, claimableYield]);

  // Web3 Action Modal State
  const [web3ModalState, setWeb3ModalState] = useState<{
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

  const triggerUserAction = (title: string, contract: string, method: string, amount: string, icon: string = '⚡', mutation?: () => void) => {
    setWeb3ModalState({
      isOpen: true,
      title: `Execute ${title}`,
      subtitle: `Protocol Smart Contract Execution for ${title}`,
      contractName: contract,
      methodName: method,
      amountLabel: 'Amount / Value',
      amountValue: amount,
      params: [
        { label: 'Beneficiary Wallet', value: selectedAccount?.address || '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' },
        { label: 'Network', value: 'Ethereum Sepolia Mainnet' },
      ],
      icon,
      onExecute: async () => {
        await new Promise((r) => setTimeout(r, 600));
      },
      onSuccessMutation: () => {
        if (mutation) mutation();
      },
    });
  };


  const USER_MODULES = [
    { id: 'overview', label: '🚀 Operating System Hub', icon: Activity },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'portfolio', label: 'Portfolio', icon: PieChart },
    { id: 'deposit', label: 'Deposit / Withdraw', icon: ArrowDownToLine },
    { id: 'borrow', label: 'Borrow', icon: Coins },
    // { id: 'repay', label: 'Repay Loan', icon: RefreshCcw },
    { id: 'emi', label: 'EMI Payments', icon: CalendarClock },
    { id: 'view-all-loans', label: 'View All Loans', icon: Coins },
    // { id: 'loan-monitoring', label: 'Loan Monitoring', icon: Activity },
    // { id: 'defaulted-loans', label: 'Defaulted Loans', icon: AlertTriangle }, // hidden
    { id: 'liquidation', label: 'Liquidation', icon: Coins },
    // { id: 'loan-reports', label: 'Loan Reports', icon: PieChart },
    { id: 'history', label: 'Transaction History', icon: History },
    // { id: 'staking', label: 'Staking', icon: TrendingUp },
    // { id: 'rewards', label: 'Rewards', icon: Gift },
    { id: 'nft-ecosystem', label: 'NFT Ecosystem', icon: Layers },
    // { id: 'ai-59c', label: '🤖 59C AI Games & Learning', icon: Bot },
    { id: 'ico', label: 'ICO Participation', icon: Rocket },
    // { id: 'vesting', label: 'Claim Vesting', icon: Download },
    { id: 'credit', label: 'Credit Score', icon: ShieldCheck },
    // { id: 'notifications', label: 'Notifications', icon: Bell },
    // { id: 'settings', label: 'Settings', icon: Settings },
    // { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="space-y-6">
      {/* LIVE WEB3 WALLET & BALANCES BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                Financial Protocol Hub
              </span>

              {wallet.isConnected && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Wallet Connected
                </span>
              )}

              {(user?.kycStatus === 'approved' || user?.isKycVerified) && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  KYC Verified
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Hello, {(() => {
                const displayName = user?.name || (user?.email ? user.email.split('@')[0] : '');
                if (!displayName) return 'User';
                return displayName.charAt(0).toUpperCase() + displayName.slice(1);
              })()} 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Real-time assets, lending metrics, and yield statistics on BNB Smart Chain.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Balances Display */}
            <div className="flex items-center gap-4 bg-slate-950/70 border border-slate-800/80 px-4 py-2 rounded-2xl text-xs font-mono">
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">BNB Balance</div>
                <div className="text-xs font-black text-amber-300">{wallet.balanceBNB} tBNB</div>
              </div>
              <div className="w-px h-6 bg-slate-800" />
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">ABCD Tokens</div>
                <div className="text-xs font-black text-emerald-300">{wallet.balanceABCD} ABCD</div>
              </div>
            </div>

            {!wallet.isConnected ? (
              <button
                onClick={() => setIsWalletModalOpen(true)}
                className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer flex items-center gap-1.5"
              >
                <Wallet className="w-4 h-4" /> Connect Wallet
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => wallet.loginWithSignature()}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5"
                >
                  🔑 SIWE Login
                </button>
                <button
                  onClick={() => wallet.disconnectWallet()}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
                >
                  Disconnect
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Web3WalletConnectModal isOpen={isWalletModalOpen} onClose={() => setIsWalletModalOpen(false)} />

      {/* MASTER USER NAVIGATION MENU BAR */}
      <div className="bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 rounded-2xl p-2.5 shadow-xl shadow-slate-950/40">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1">
          {USER_MODULES.map((tab) => {
            const IconComp = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all duration-200 flex items-center gap-2 cursor-pointer whitespace-nowrap ${isSelected
                  ? 'bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/30 scale-[1.03] border border-emerald-200'
                  : 'bg-slate-950/90 text-slate-400 hover:text-white hover:bg-slate-800/90 border border-slate-800/80'
                  }`}
              >
                <IconComp className={`w-4 h-4 ${isSelected ? 'text-slate-950' : 'text-emerald-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DYNAMIC CONTENT RENDERING BASED ON ACTIVE TAB */}

      {activeTab === 'overview' && (
        <NextGenProtocolDashboard userAddress={selectedAccount?.address} onNavigateTab={(t) => setActiveTab(t)} />
      )}
      {activeTab === 'wallet' && <CeFiDashboard />}
      {activeTab === 'portfolio' && <PortfolioDashboard />}
      {activeTab === 'ico' && <ICOLaunchpad />}
      {(activeTab === 'deposit' || activeTab === 'withdraw') && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6 max-w-3xl mx-auto font-mono">
          {/* Sub-Tab Navigation Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
            <h2 className="text-xl font-bold text-white uppercase flex items-center gap-2">
              <Repeat className="w-5 h-5 text-emerald-400" /> Deposit & Withdraw Funds
            </h2>
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setDepositSubTab('deposit')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${depositSubTab === 'deposit'
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'text-slate-400 hover:text-white'
                  }`}
              >
                <ArrowDownToLine className="w-3.5 h-3.5" /> Deposit
              </button>
              <button
                onClick={() => setDepositSubTab('withdraw')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${depositSubTab === 'withdraw'
                    ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                    : 'text-slate-400 hover:text-white'
                  }`}
              >
                <ArrowUpFromLine className="w-3.5 h-3.5" /> Withdraw
              </button>
            </div>
          </div>

          {/* Deposit Content Panel */}
          {depositSubTab === 'deposit' && (
            <CollateralDepositForm />
          )}

          {/* Withdraw Content Panel */}
          {depositSubTab === 'withdraw' && (
            kycStatus === 'approved' ? (
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Available Balance:</span>
                  <span className="text-white font-bold">$12,450.00 USDC</span>
                </div>
                <input
                  type="number"
                  placeholder="Enter amount to withdraw..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none focus:border-rose-500/50"
                />
                <button
                  onClick={() => triggerUserAction('Initiate Withdrawal', 'TreasuryVault', 'withdrawTokens', '1,000 USDC', '💸')}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl transition cursor-pointer"
                >
                  Initiate Withdrawal 💸
                </button>
              </div>
            ) : (
              <div className="p-8 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
                <Lock className="w-10 h-10 text-slate-500" />
                <h3 className="text-xl font-bold text-white">KYC Verification Required</h3>
                <p className="text-xs text-slate-400 max-w-md">You must complete Identity Verification to unlock withdrawals and higher limits.</p>
                <button
                  onClick={() => setActiveTab('wallet')}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                >
                  Go to Verification
                </button>
              </div>
            )
          )}
        </div>
      )}
      {['borrow', 'repay', 'emi', 'view-all-loans', 'loan-monitoring', 'defaulted-loans', 'liquidation', 'loan-reports'].includes(activeTab) && (
        kycStatus === 'approved' ? (
          <P2PLendingDashboard activeTab={activeTab} />
        ) : (
          <div className="bg-slate-900 border border-slate-800 p-10 rounded-3xl flex flex-col items-center justify-center text-center space-y-4 max-w-2xl mx-auto">
            <Lock className="w-12 h-12 text-slate-500 mb-2" />
            <h3 className="text-2xl font-bold text-white">KYC Verification Required</h3>
            <p className="text-slate-400">P2P Lending and Borrowing is restricted to verified users to maintain a secure ecosystem.</p>
            <button onClick={() => setActiveTab('wallet')} className="mt-4 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition cursor-pointer">
              Go to Verification
            </button>
          </div>
        )
      )}

      {activeTab === 'history' && <TransactionHistory />}
      {activeTab === 'ai-59c' && <AIGamesDashboard />}

      {activeTab === 'staking' && (
        <div className="space-y-6">
          <ProtocolDashboard />
          <ContractInteractDashboard />
        </div>
      )}

      {/* {activeTab === 'rewards' && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6 max-w-3xl mx-auto">
          <h2 className="text-xl font-bold text-white uppercase flex items-center gap-2 border-b border-slate-800 pb-3">
            <Gift className="w-5 h-5 text-pink-400" /> Protocol Rewards
          </h2>
          <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl text-center space-y-4 font-mono">
            <div className="text-slate-400 text-sm">Total Claimable ABCD Yield</div>
            <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-indigo-400">
              {claimableYield > 0 ? `${claimableYield.toLocaleString()} ABCD` : '0.00 ABCD'}
            </div>
            <p className="text-xs text-slate-500">
              {claimableYield > 0 ? `Value: ~$${(claimableYield * 1.25).toFixed(2)} USDC` : 'Yield Claimed ✓'}
            </p>

            {cooldownSeconds > 0 ? (
              <div className="p-3 bg-slate-900 border border-pink-500/30 rounded-xl text-xs text-pink-300 font-bold flex flex-col items-center gap-1 animate-pulse">
                <span>🎁 Yield Claimed Successfully!</span>
                <span>Accumulating new on-chain yield... Re-enabling in {cooldownSeconds}s</span>
              </div>
            ) : (
              <button
                onClick={handleClaimRewardsSubmit}
                disabled={claimableYield === 0}
                className="px-8 py-3 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-bold rounded-xl transition cursor-pointer shadow-lg shadow-pink-500/20 disabled:opacity-50"
              >
                Claim All Rewards
              </button>
            )}
          </div>
        </div>
      )} */}

      {/* 12 Operational Sub-Tabs Routed to MasterProtocolManager - HIDDEN */}
      {/* {['view-all-loans', 'loan-monitoring', 'defaulted-loans', 'liquidation', 'loan-reports', 'token-management', 'nft-management', 'franchise-management', 'ai-management', 'education-management', 'platform-settings'].includes(activeTab) && (
        <MasterProtocolManager initialTab={activeTab} userAddress={selectedAccount?.address} />
      )} */}

      {/* Franchise Sub-Modules (Franchise Licensing, Operator KYC, Revenue Share, Audit Franchisees) */}
      {['franchise-licensing', 'operator-kyc', 'revenue-share', 'audit-franchisees'].includes(activeTab) && (
        <FranchiseSubModuleManager tab={activeTab as any} userAddress={selectedAccount?.address} />
      )}

      {/* NFT Ecosystem — Unified Legion / Franchise / Loan NFT Portal */}
      {activeTab === 'nft-ecosystem' && (
        <NFTEcosystem connectedWallet={selectedAccount?.address} />
      )}

      {/* {activeTab === 'vesting' && (
        <ClaimPortal
          schedules={props.schedules}
          selectedAccount={props.selectedAccount}
          currentTimestamp={props.currentTimestamp}
          computeVestedAmount={props.computeVestedAmount}
          computeReleasableAmount={props.computeReleasableAmount}
          onClaim={props.onClaim}
          formatUnits={props.formatUnits}
          formatDuration={props.formatDuration}
          paused={props.paused}
        />
      )} */}

      {activeTab === 'referral' && <ReferralSystem />}

      {activeTab === 'credit' && <ReputationSystem />}

      {activeTab === 'notifications' && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-white uppercase flex items-center gap-2 border-b border-slate-800 pb-3">
            <Bell className="w-5 h-5 text-amber-400" /> Notifications
          </h2>
          <div className="space-y-3">
            <div className="p-4 bg-slate-950 border border-amber-500/20 rounded-2xl text-sm">
              <span className="font-bold text-amber-400 mr-2">Alert:</span>
              <span className="text-slate-300">Your EMI payment of $410.20 is due in 3 days.</span>
            </div>
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-sm">
              <span className="font-bold text-emerald-400 mr-2">Success:</span>
              <span className="text-slate-300">Successfully claimed 450 ABCD rewards.</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-white uppercase flex items-center gap-2 border-b border-slate-800 pb-3">
            <Settings className="w-5 h-5 text-slate-400" /> Preferences
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-2xl">
              <div>
                <div className="font-bold text-white text-sm">Dark Mode</div>
                <div className="text-xs text-slate-400">Toggle application theme</div>
              </div>
              <div className="w-10 h-5 bg-indigo-600 rounded-full flex items-center px-1">
                <div className="w-3 h-3 bg-white rounded-full translate-x-5"></div>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-2xl">
              <div>
                <div className="font-bold text-white text-sm">Email Alerts</div>
                <div className="text-xs text-slate-400">Receive liquidation warnings</div>
              </div>
              <div className="w-10 h-5 bg-indigo-600 rounded-full flex items-center px-1">
                <div className="w-3 h-3 bg-white rounded-full translate-x-5"></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-white uppercase flex items-center gap-2 border-b border-slate-800 pb-3">
            <User className="w-5 h-5 text-indigo-400" /> Identity & Profile
          </h2>
          <div className="flex flex-col items-center text-center space-y-4 py-4">
            <div className="w-20 h-20 rounded-full bg-slate-800 border-2 border-indigo-500 flex items-center justify-center">
              <User className="w-10 h-10 text-slate-400" />
            </div>
            <div>
              <div className="text-lg font-bold text-white">{wallet.address || user?.walletAddress || "Wallet not linked"}</div>
              <div className="text-sm text-emerald-400 font-bold mt-1">KYC Status: {kycStatus}</div>
            </div>
            <button
              onClick={() => window.location.assign('/profile')}
              className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition cursor-pointer"
            >
              Edit Profile
            </button>
          </div>
        </div>
      )}

      {/* WEB3 ACTION MODAL FOR CLIENT ACTIONS */}
      <Web3ActionModal
        {...web3ModalState}
        onClose={() => setWeb3ModalState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
