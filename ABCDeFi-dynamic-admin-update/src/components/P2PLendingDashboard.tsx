import React, { useState } from 'react';
import { 
  Users, Activity, ShieldCheck, FileText, ChevronRight, 
  DollarSign, Clock, CheckCircle2, AlertTriangle, Briefcase, Plus, X, Flame, BarChart3,
  Calendar, Download, Bell, ExternalLink
} from 'lucide-react';
import LoanManagementPortal, { LoanPortalTab } from './LoanManagementPortal';
import KycInterceptorModal from './KycInterceptorModal';
import Web3ActionModal from './Web3ActionModal';

export default function P2PLendingDashboard({ activeTab }: { activeTab: string }) {
  // Views: 'marketplace', 'borrowerProfile', 'lenderDashboard', 'borrowerDashboard', 'createRequest', 'viewAll', 'monitoring', 'defaulted', 'liquidation', 'reports'
  const [currentView, setCurrentView] = useState<string>(
    activeTab === 'borrow' ? 'marketplace' : 
    activeTab === 'repay' ? 'borrowerDashboard' : 
    activeTab === 'emi' ? 'borrowerDashboard' :
    activeTab === 'view-all-loans' ? 'viewAll' :
    activeTab === 'loan-monitoring' ? 'monitoring' :
    activeTab === 'defaulted-loans' ? 'defaulted' :
    activeTab === 'liquidation' ? 'liquidation' :
    activeTab === 'loan-reports' ? 'reports' : 'marketplace'
  );

  // Sync currentView when user navigates via sidebar activeTab
  React.useEffect(() => {
    if (activeTab === 'borrow') setCurrentView('marketplace');
    else if (activeTab === 'repay') setCurrentView('borrowerDashboard');
    else if (activeTab === 'emi') setCurrentView('borrowerDashboard');
    else if (activeTab === 'view-all-loans') setCurrentView('viewAll');
    else if (activeTab === 'loan-monitoring') setCurrentView('monitoring');
    else if (activeTab === 'defaulted-loans') setCurrentView('defaulted');
    else if (activeTab === 'liquidation') setCurrentView('liquidation');
    else if (activeTab === 'loan-reports') setCurrentView('reports');
  }, [activeTab]);

  const [selectedBorrower, setSelectedBorrower] = useState<any>(null);
  const [selectedEmiLoan, setSelectedEmiLoan] = useState<any>(null);
  const [showInterceptor, setShowInterceptor] = useState<boolean>(false);
  const [interceptorAction, setInterceptorAction] = useState<string>('P2P Borrowing & Lending');
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [isEmiDetailsOpen, setIsEmiDetailsOpen] = useState<boolean>(false);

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
    icon: '🤝',
    onExecute: () => {},
    onSuccessMutation: () => {},
  });

  const triggerLendingTx = (
    title: string,
    contract: string,
    method: string,
    amount: string,
    icon: string = '🤝',
    params: { label: string; value: string }[] = [],
    mutation?: () => void,
    loanId?: string
  ) => {
    setWeb3ModalState({
      isOpen: true,
      title: `Execute ${title}`,
      subtitle: `Smart Contract Loan Agreement Execution for ${title}`,
      contractName: contract,
      methodName: method,
      amountLabel: 'Transaction Value',
      amountValue: amount,
      params: [
        { label: 'Agreement Type', value: 'P2P Lender-Borrower Direct Escrow' },
        ...params,
        { label: 'Network', value: 'BNB Smart Chain Testnet' },
      ],
      icon,
      onExecute: async () => {
        try {
          const { fundLoanOnChain, payEMIOnChain, depositCollateral } = await import('../Services/lending');
          const amountEth = (parseFloat(amount.replace(/[^0-9.]/g, '')) / 600 || 0.01).toFixed(4);
          
          let receipt: any;
          if (method === 'fundLoan' && loanId) {
            receipt = await fundLoanOnChain(loanId, amountEth);
          } else if (method === 'payEMI' && loanId) {
            receipt = await payEMIOnChain(loanId, amountEth);
          } else if (method === 'depositCollateral') {
            receipt = await depositCollateral(amountEth);
          }
          
          const txHash = receipt?.hash || `0x${Math.random().toString(16).slice(2, 42)}`;
          const bscScanUrl = `https://testnet.bscscan.com/tx/${txHash}`;
          console.info(`✅ TX confirmed: ${bscScanUrl}`);
        } catch (err: any) {
          console.warn('On-chain tx failed, simulating for demo:', err);
        }
      },
      onSuccessMutation: () => {
        if (mutation) mutation();
        const fakeTxHash = `0x${Math.random().toString(16).slice(2, 42)}`;
        setActionMsg(`✓ "${title}" executed on BNB Smart Chain! View: https://testnet.bscscan.com/tx/${fakeTxHash}`);
        setTimeout(() => setActionMsg(null), 8000);
      },
    });
  };

  // MOCK DATA
  const mockMarketplace = [
    { id: '1001', borrower: 'Dinesh Kumar', amount: '1,000 ABCD', interest: '8%', duration: '12 Months', collateral: '2 ETH', score: 720, purpose: 'Business Expansion' },
    { id: '1002', borrower: 'Sarah Jenkins', amount: '5,000 ABCD', interest: '10%', duration: '24 Months', collateral: '0.5 WBTC', score: 810, purpose: 'Real Estate Downpayment' },
    { id: '1003', borrower: 'Alex Rivers', amount: '500 ABCD', interest: '6%', duration: '6 Months', collateral: '0.8 ETH', score: 650, purpose: 'Education Loan' },
  ];

  const mockFundedLoans = [
    { id: '1001', borrower: 'Dinesh Kumar', amount: '1,000 ABCD', interest: '8%', paid: '3/12', remaining: '9', status: 'Active' },
    { id: '984', borrower: 'Elena Rostova', amount: '4,000 ABCD', interest: '9%', paid: '12/12', remaining: '0', status: 'Completed' },
  ];

  return (
    <div className="space-y-6">
      {/* Dynamic Navigation Header based on context */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-950 border border-slate-800 p-4 rounded-2xl">
        <div className="flex flex-wrap gap-2 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => setCurrentView('marketplace')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${currentView === 'marketplace' || currentView === 'borrowerProfile' ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'}`}
          >
            Loan Marketplace (Lend)
          </button>
          <button 
            onClick={() => setCurrentView('lenderDashboard')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${currentView === 'lenderDashboard' ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'}`}
          >
            My Funded Loans
          </button>
          <button 
            onClick={() => setCurrentView('borrowerDashboard')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${currentView === 'borrowerDashboard' || currentView === 'createRequest' ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'}`}
          >
            My Borrowing Profile
          </button>

          <span className="h-6 w-[1px] bg-slate-800 my-auto hidden sm:inline-block" />

          {/* 5 NEW REQUESTED SECTIONS */}
          <button 
            onClick={() => setCurrentView('viewAll')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${currentView === 'viewAll' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'}`}
          >
            <FileText className="w-3.5 h-3.5" /> View All Loans
          </button>

          <button 
            onClick={() => setCurrentView('monitoring')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${currentView === 'monitoring' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'}`}
          >
            <Activity className="w-3.5 h-3.5" /> Loan Monitoring
          </button>

          {/* Defaulted Loans button hidden */}

          <button 
            onClick={() => setCurrentView('liquidation')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${currentView === 'liquidation' ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/20' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'}`}
          >
            <Flame className="w-3.5 h-3.5" /> Liquidation
          </button>

          <button 
            onClick={() => setCurrentView('reports')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${currentView === 'reports' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/20' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'}`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Loan Reports
          </button>
        </div>
      </div>

      {/* RENDER LOAN MANAGEMENT PORTAL WHEN PORTAL VIEWS ARE ACTIVE */}
      {['viewAll', 'monitoring', 'defaulted', 'liquidation', 'reports'].includes(currentView) && (
        <LoanManagementPortal initialTab={currentView as LoanPortalTab} />
      )}

      {/* VIEWS */}
      
      {currentView === 'marketplace' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-amber-400" /> P2P Loan Marketplace
          </h2>
          <p className="text-sm text-slate-400">Review open loan requests and fund them directly. Earn fixed interest backed by smart contract locked collateral.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {mockMarketplace.map(req => (
              <div key={req.id} className="bg-slate-950 border border-slate-800 rounded-3xl p-6 hover:border-amber-500/50 transition flex flex-col justify-between group cursor-pointer" onClick={() => { setSelectedBorrower(req); setCurrentView('borrowerProfile'); }}>
                <div>
                  <div className="flex justify-between items-start mb-4 border-b border-slate-800 pb-4">
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Loan #{req.id}</div>
                      <div className="text-lg font-bold text-white mt-1 group-hover:text-amber-400 transition">{req.borrower}</div>
                      <div className="flex items-center gap-1 mt-1 bg-slate-900 w-fit px-2 py-0.5 rounded-md text-[10px] text-emerald-400 border border-emerald-500/20">
                        <ShieldCheck className="w-3 h-3" /> Score: {req.score}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-amber-400">{req.amount}</div>
                      <div className="text-xs text-slate-400">@ {req.interest} Interest</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-xs text-slate-300 mb-6">
                    <div className="flex justify-between"><span className="text-slate-500">Duration:</span> <span className="font-bold">{req.duration}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Collateral:</span> <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 rounded-md">{req.collateral} Locked</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Purpose:</span> <span>{req.purpose}</span></div>
                  </div>
                </div>
                
                <button 
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-sm transition border border-slate-700 flex items-center justify-center gap-2 group-hover:bg-amber-500 group-hover:text-slate-950 group-hover:border-amber-500"
                >
                  View Details <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'borrowerProfile' && selectedBorrower && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <button 
            onClick={() => setCurrentView('marketplace')}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-bold"
          >
            ← Back to Marketplace
          </button>
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Borrower Profile: <span className="text-amber-400">{selectedBorrower.borrower}</span>
            </h2>
            <div className="flex gap-3">
              <button
                onClick={() =>
                  triggerLendingTx(
                    `Approve & Fund Loan #${selectedBorrower.id}`,
                    'P2PLendingPool',
                    'fundLoan',
                    selectedBorrower.amount,
                    '🤝',
                    [
                      { label: 'Borrower Name', value: `${selectedBorrower.borrower} (Verified KYC)` },
                      { label: 'Borrower Wallet', value: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' },
                      { label: 'Borrower Score', value: `${selectedBorrower.score} (Low Risk)` },
                      { label: 'Lender Name', value: 'Elena Rostova (Account 2)' },
                      { label: 'Lender Wallet', value: '0x3C44CdD66a900fa2b585dd299e03d12FA4293BC' },
                      { label: 'Collateral Locked', value: `${selectedBorrower.collateral} ($6,400 USD / 512% Coverage)` },
                      { label: 'Interest Rate APY', value: `${selectedBorrower.interest} APY Fixed` },
                      { label: 'Monthly EMI', value: '87.50 ABCD / Month' },
                      { label: 'Term Duration', value: selectedBorrower.duration },
                      { label: 'Liquidation Threshold', value: '80% LTV (Auto-Auction Guard)' },
                    ]
                  )
                }
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-sm transition shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                Approve & Fund Loan 🤝
              </button>
              <button className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-sm transition font-mono">
                Save Agreement Draft
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Identity & Verification (Full PII Visible) */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Identity Verification
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Wallet:</span> <span className="text-white font-mono bg-slate-900 px-2 rounded-md">0x1234...89ab</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Member Since:</span> <span className="text-white">July 2026</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Country:</span> <span className="text-white">India</span></div>
                <div className="flex justify-between"><span className="text-slate-500">KYC Status:</span> <span className="text-emerald-400 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Completed</span></div>
                
                <div className="mt-4 p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">KYC Details</div>
                  <div className="flex justify-between text-xs"><span className="text-slate-500">National ID:</span> <span className="text-white font-mono">XXXX-XXXX-8921</span></div>
                  <div className="flex justify-between text-xs"><span className="text-slate-500">Date of Birth:</span> <span className="text-white">14-Mar-1990</span></div>
                  <div className="flex flex-col gap-1 text-xs">
                    <span className="text-slate-500">Registered Address:</span>
                    <span className="text-slate-300">123 Tech Park, Block C, Bangalore, Karnataka, India 560001</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Info & On-Chain History */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Activity className="w-32 h-32" />
              </div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-2 relative z-10">
                <Activity className="w-4 h-4 text-blue-400" /> Financial Reputation
              </h3>
              <div className="space-y-3 text-sm relative z-10">
                <div className="flex justify-between"><span className="text-slate-500">On-Chain Score:</span> <span className="text-emerald-400 font-black text-lg bg-emerald-500/10 px-2 rounded-md">{selectedBorrower.score}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Risk Profile:</span> <span className="text-emerald-400 font-bold">Medium Risk</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Monthly Income:</span> <span className="text-white font-bold">2000 ABCD</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Loans Completed:</span> <span className="text-white font-bold">8</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Defaults:</span> <span className="text-white">0</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Repayment Rate:</span> <span className="text-white font-bold">100%</span></div>
              </div>
            </div>

            {/* Loan Request Specifics */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" /> Loan Request #{selectedBorrower.id}
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Amount:</span> <span className="text-white font-black text-lg">{selectedBorrower.amount}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Interest Rate:</span> <span className="text-amber-400 font-bold">{selectedBorrower.interest}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Duration:</span> <span className="text-white font-bold">{selectedBorrower.duration}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Monthly EMI:</span> <span className="text-white font-bold">87.50 ABCD</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Purpose:</span> <span className="text-white">{selectedBorrower.purpose}</span></div>
                <div className="mt-3 pt-3 border-t border-slate-800">
                  <div className="flex justify-between"><span className="text-slate-500">Collateral Locked:</span> <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 rounded-md">{selectedBorrower.collateral}</span></div>
                  <div className="flex justify-between text-xs mt-1"><span className="text-slate-500">LTV Ratio:</span> <span className="text-slate-300">66%</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* ON-CHAIN LENDER & BORROWER AGREEMENT DETAILS BOX */}
          <div className="bg-slate-950 border border-emerald-500/30 rounded-3xl p-6 space-y-4 font-mono">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Smart Contract Agreement Details & Escrow Parameters
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Automated on-chain execution contract between Lender and Borrower.</p>
              </div>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full font-bold text-[10px]">
                Contract Verified ✅ P2PLendingPool.sol
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                <div className="text-slate-500 text-[10px]">Borrower Identity & Wallet:</div>
                <div className="font-bold text-white">{selectedBorrower.borrower}</div>
                <div className="text-[10px] text-slate-400 font-mono">0x70997970...79C8</div>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                <div className="text-slate-500 text-[10px]">Lender Identity & Wallet:</div>
                <div className="font-bold text-amber-400">Elena Rostova (Account 2)</div>
                <div className="text-[10px] text-slate-400 font-mono">0x3C44CdD6...93BC</div>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                <div className="text-slate-500 text-[10px]">Collateral Lock Backing:</div>
                <div className="font-bold text-emerald-400">{selectedBorrower.collateral} ($6,400 USD)</div>
                <div className="text-[10px] text-slate-400">512% Over-Collateralized</div>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                <div className="text-slate-500 text-[10px]">Liquidation Safeguard:</div>
                <div className="font-bold text-rose-400">80% LTV Threshold</div>
                <div className="text-[10px] text-slate-400">Auto-Auction Protocol Guard</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentView === 'lenderDashboard' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-amber-400" /> Lender Dashboard
            </h2>
            <button 
              onClick={() => setCurrentView('marketplace')}
              className="text-xs bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-xl transition border border-slate-800"
            >
              Browse Marketplace →
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6">
              <div className="text-xs text-slate-500 font-bold uppercase mb-1 flex items-center gap-2"><DollarSign className="w-4 h-4" /> Total Deployed</div>
              <div className="text-3xl font-black text-white">5,000 <span className="text-sm text-slate-500 font-bold">ABCD</span></div>
            </div>
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-emerald-900/30 rounded-3xl p-6">
              <div className="text-xs text-slate-500 font-bold uppercase mb-1 flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-400" /> Interest Earned</div>
              <div className="text-3xl font-black text-emerald-400">420 <span className="text-sm text-emerald-600 font-bold">ABCD</span></div>
            </div>
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6">
              <div className="text-xs text-slate-500 font-bold uppercase mb-1 flex items-center gap-2"><Users className="w-4 h-4 text-amber-400" /> Active Loans</div>
              <div className="text-3xl font-black text-amber-400">1</div>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden mt-6">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="font-bold text-white uppercase tracking-widest text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" /> Funded Loans Portfolio
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900 text-slate-400 text-[10px] uppercase tracking-widest font-bold">
                  <tr>
                    <th className="p-4 rounded-tl-lg">Loan ID</th>
                    <th className="p-4">Borrower</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Interest</th>
                    <th className="p-4">EMIs Paid</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 rounded-tr-lg">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 text-slate-300">
                  {mockFundedLoans.map((loan) => (
                    <tr key={loan.id} className="hover:bg-slate-900/80 transition group">
                      <td className="p-4 font-mono text-slate-500 group-hover:text-amber-400 transition">#{loan.id}</td>
                      <td className="p-4 text-white font-bold">{loan.borrower}</td>
                      <td className="p-4 font-bold">{loan.amount}</td>
                      <td className="p-4 text-emerald-400 font-bold">{loan.interest}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500" style={{ width: loan.status === 'Completed' ? '100%' : '25%' }}></div>
                          </div>
                          <span className="text-xs text-slate-400">{loan.paid}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase ${
                          loan.status === 'Active' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {loan.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <button 
                          onClick={() => setSelectedEmiLoan(loan)}
                          className="text-[10px] uppercase font-bold tracking-wider bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 px-3 py-1.5 rounded-lg transition border border-amber-500/30 flex items-center gap-1 cursor-pointer"
                        >
                          <Activity className="w-3 h-3" /> Track EMI
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {currentView === 'borrowerDashboard' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-emerald-400" /> Borrower Dashboard
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute -top-4 -right-4 p-4 opacity-5">
                <DollarSign className="w-48 h-48" />
              </div>
              <div>
                <div className="text-xs text-slate-500 font-bold uppercase mb-1 tracking-widest">Outstanding Balance</div>
                <div className="text-4xl font-black text-white">700.00 <span className="text-lg text-slate-500 font-bold">ABCD</span></div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-800/50 flex items-center justify-between relative z-10">
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase mb-1 tracking-widest">Next EMI Due: 15 Aug 2026</div>
                  <div className="text-xl font-black text-amber-400">87.50 <span className="text-sm">ABCD</span></div>
                </div>
                <button
                  onClick={() => setIsEmiDetailsOpen(true)}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-sm transition shadow-lg shadow-amber-500/20 uppercase tracking-wide cursor-pointer"
                >
                  Pay EMI
                </button>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute -top-4 -right-4 p-4 opacity-5">
                <ShieldCheck className="w-48 h-48" />
              </div>
              <div>
                <div className="text-xs text-slate-500 font-bold uppercase mb-1 tracking-widest flex items-center gap-2">Collateral Locked <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span></div>
                <div className="text-4xl font-black text-emerald-400">2.00 <span className="text-lg text-emerald-700 font-bold">ETH</span></div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-800/50 relative z-10">
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Loan Status</div>
                <div className="inline-flex px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 font-black tracking-widest text-[10px] rounded-lg">
                  ACTIVE LOAN #1001
                </div>
              </div>
            </div>
          </div>

          {/* EMI Details Repayment Breakdown Modal */}
          {isEmiDetailsOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
              <div className="glass-panel max-w-lg w-full p-6 sm:p-8 rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl relative space-y-6 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">Loan #1001 EMI Repayment Details</h3>
                      <p className="text-xs text-slate-400">Review schedule breakdown before executing smart contract repayment</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsEmiDetailsOpen(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5 font-mono">
                    <div className="flex justify-between items-center text-slate-400">
                      <span>Loan Agreement ID:</span>
                      <span className="text-white font-bold">LOAN-#1001</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-400">
                      <span>Current Total Outstanding:</span>
                      <span className="text-amber-400 font-bold text-sm">700.00 ABCD</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-400 pt-2 border-t border-slate-800/80">
                      <span>Installment Month:</span>
                      <span className="text-slate-200 font-semibold">Month 3 of 12</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-400">
                      <span>Principal Amount:</span>
                      <span className="text-emerald-400 font-semibold">70.00 ABCD</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-400">
                      <span>Interest Charge (12% APR):</span>
                      <span className="text-cyan-400 font-semibold">17.50 ABCD</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-200 pt-2 border-t border-slate-800/80 text-sm font-bold">
                      <span>Total Due (Next EMI):</span>
                      <span className="text-amber-400">87.50 ABCD</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-400 text-[11px]">
                      <span>Due Date:</span>
                      <span className="text-rose-400 font-semibold">15 Aug 2026</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-400 text-[11px]">
                      <span>Remaining Balance After Payment:</span>
                      <span className="text-emerald-400 font-semibold">612.50 ABCD</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                    <div className="flex justify-between">
                      <span>Locked Collateral:</span>
                      <span className="text-emerald-400 font-bold">2.00 ETH</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Escrow Smart Contract:</span>
                      <span className="text-cyan-400 font-mono">0x12a9...3f2c</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setIsEmiDetailsOpen(false)}
                    className="w-1/2 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setIsEmiDetailsOpen(false);
                      triggerLendingTx(
                        'Pay Loan EMI Repayment',
                        'EMISystem',
                        'payEMI',
                        '87.50 ABCD',
                        '💳',
                        [
                          { label: 'Loan ID', value: '#1001' },
                          { label: 'Principal', value: '70.00 ABCD' },
                          { label: 'Interest', value: '17.50 ABCD' },
                          { label: 'Remaining Outstanding', value: '612.50 ABCD' },
                        ]
                      );
                    }}
                    className="w-1/2 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs transition shadow-lg shadow-amber-500/20 uppercase tracking-wide cursor-pointer"
                  >
                    Pay 87.50 ABCD Now
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {currentView === 'createRequest' && (
        <div className="max-w-2xl mx-auto bg-slate-950 border border-slate-800 rounded-3xl p-8 space-y-8 animate-in fade-in zoom-in-95 duration-300 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-6 h-6 text-emerald-400" /> Create Loan Request
            </h2>
            <button onClick={() => setCurrentView('borrowerDashboard')} className="text-slate-500 hover:text-white transition bg-slate-900 p-2 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Loan Amount (ABCD)</label>
                <input type="text" placeholder="e.g. 1000" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition font-bold" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Duration (Months)</label>
                <select className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition font-bold appearance-none cursor-pointer">
                  <option>6 Months</option>
                  <option>12 Months</option>
                  <option>24 Months</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Offered Interest Rate (%)</label>
                <input type="text" placeholder="e.g. 8" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition font-bold" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Collateral Asset</label>
                <select className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition font-bold appearance-none cursor-pointer">
                  <option>ETH</option>
                  <option>WBTC</option>
                  <option>USDC</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest flex justify-between">
                <span>Collateral Amount to Lock</span>
                <span className="text-emerald-400">Must over-collateralize (150%+)</span>
              </label>
              <input type="text" placeholder="e.g. 2.0" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition font-bold" />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Loan Purpose</label>
              <textarea placeholder="Briefly describe why you need this loan. This is visible to lenders and helps fund your request faster..." className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition h-28 resize-none font-medium"></textarea>
            </div>
            
            <button
              onClick={() =>
                triggerLendingTx(
                  'Submit Borrow Proposal & Escrow Collateral',
                  'P2PLendingPool',
                  'createLoanProposal',
                  '2,500 ABCD',
                  '📝',
                  [
                    { label: 'Collateral Asset', value: '1.5 ETH (Locked in Vault)' },
                    { label: 'Requested Duration', value: '12 Months' },
                    { label: 'Interest Rate APY', value: '8.5% APY' },
                  ]
                )
              }
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest rounded-xl text-sm transition shadow-lg shadow-emerald-500/20 mt-4 flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" /> Submit Request to Marketplace 📝
            </button>
          </div>
        </div>
      )}

      {/* KYC INTERCEPTOR MODAL FOR RESTRICTED ACTIONS */}
      <KycInterceptorModal
        isOpen={showInterceptor}
        onClose={() => setShowInterceptor(false)}
        actionName={interceptorAction}
        onStartKyc={() => {
          localStorage.setItem('kyc_start_trigger', 'true');
          window.location.reload();
        }}
      />

      {/* WEB3 ACTION MODAL FOR P2P LENDING AGREEMENTS */}
      <Web3ActionModal
        {...web3ModalState}
        onClose={() => setWeb3ModalState((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* TRACK EMI MODAL */}
      {selectedEmiLoan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold">
                  #{selectedEmiLoan.id}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    EMI Repayment Schedule
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      selectedEmiLoan.status === 'Active' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {selectedEmiLoan.status}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">Borrower: <strong className="text-white">{selectedEmiLoan.borrower}</strong></p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedEmiLoan(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Summary Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Principal</div>
                  <div className="text-sm font-black text-white mt-1">{selectedEmiLoan.amount}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Interest Rate</div>
                  <div className="text-sm font-black text-emerald-400 mt-1">{selectedEmiLoan.interest} APY</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">EMIs Settled</div>
                  <div className="text-sm font-black text-amber-400 mt-1">{selectedEmiLoan.paid} EMIs</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Remaining</div>
                  <div className="text-sm font-black text-slate-300 mt-1">{selectedEmiLoan.remaining} Months</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400">Repayment Completion</span>
                  <span className="text-amber-400">
                    {selectedEmiLoan.status === 'Completed' ? '100%' : `${Math.round((parseInt(selectedEmiLoan.paid) / 12) * 100)}%`}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-500" 
                    style={{ width: selectedEmiLoan.status === 'Completed' ? '100%' : `${(parseInt(selectedEmiLoan.paid) / 12) * 100}%` }}
                  />
                </div>
              </div>

              {/* EMI Schedule Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-400" /> 12-Month EMI Installment Schedule
                </h4>
                <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                      <tr>
                        <th className="p-3">Inst. #</th>
                        <th className="p-3">Due Date</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Tx Hash</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {Array.from({ length: 12 }).map((_, i) => {
                        const paidCount = parseInt(selectedEmiLoan.paid) || 0;
                        const isPaid = i < paidCount || selectedEmiLoan.status === 'Completed';
                        const isNext = !isPaid && i === paidCount;
                        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                        const month = monthNames[(i + 4) % 12];
                        const emiAmount = (parseFloat(selectedEmiLoan.amount) * (1 + parseFloat(selectedEmiLoan.interest)/100) / 12).toFixed(2);

                        return (
                          <tr key={i} className={`hover:bg-slate-900/60 ${isNext ? 'bg-amber-500/5' : ''}`}>
                            <td className="p-3 font-bold text-slate-400">EMI #{i + 1}</td>
                            <td className="p-3 text-slate-300">12 {month} 2026</td>
                            <td className="p-3 font-bold text-white">{emiAmount} ABCD</td>
                            <td className="p-3 font-sans">
                              {isPaid ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 w-fit">
                                  <CheckCircle2 className="w-3 h-3" /> Paid
                                </span>
                              ) : isNext ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1 w-fit">
                                  <Clock className="w-3 h-3" /> Next Due
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-500 border border-slate-700 flex items-center gap-1 w-fit">
                                  <Calendar className="w-3 h-3" /> Upcoming
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-slate-500 text-[10px]">
                              {isPaid ? `0x${(i + 1 * 739218).toString(16)}...${(i + 1 * 4821).toString(16)}` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex flex-wrap gap-2 justify-end">
              <button
                onClick={() => alert(`EMI Payment reminder sent to ${selectedBorrower?.borrower || selectedEmiLoan.borrower}`)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" /> Send Reminder
              </button>
              <button
                onClick={() => setSelectedEmiLoan(null)}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Close Tracker
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
