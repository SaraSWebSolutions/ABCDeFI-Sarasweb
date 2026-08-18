import React, { useState } from 'react';
import {
  Award,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  UserCheck,
  Landmark,
  Coins,
  Clock,
  TrendingUp,
  Loader2,
  Filter,
  Layers,
  Copy,
} from 'lucide-react';
import { LoanNFTItem, mintDualLoanNFTs } from '../Services/lending';

const DEFAULT_LOAN_NFTS: LoanNFTItem[] = [
  {
    tokenId: 'NFT-101',
    loanId: 'loan-102',
    role: 'Borrower',
    owner: '0x3C44CdD46a9380a46014605930064d7879e96f13',
    amount: '12,500 ABCD',
    interestApyBps: 1200, // 12.0%
    durationDays: 30,
    status: 'ACTIVE',
    mintedAt: '2 days ago',
  },
  {
    tokenId: 'NFT-102',
    loanId: 'loan-102',
    role: 'Lender',
    owner: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    amount: '12,500 ABCD',
    interestApyBps: 1200, // 12.0%
    durationDays: 30,
    status: 'ACTIVE',
    mintedAt: '2 days ago',
  },
  {
    tokenId: 'NFT-103',
    loanId: 'loan-103',
    role: 'Borrower',
    owner: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    amount: '2,000 ABCD',
    interestApyBps: 800, // 8.0%
    durationDays: 7,
    status: 'CLOSED',
    mintedAt: '5 days ago',
  },
  {
    tokenId: 'NFT-104',
    loanId: 'loan-103',
    role: 'Lender',
    owner: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    amount: '2,000 ABCD',
    interestApyBps: 800, // 8.0%
    durationDays: 7,
    status: 'CLOSED',
    mintedAt: '5 days ago',
  },
];

interface LoanNFTGalleryProps {
  userAddress?: string;
  onNFTMinted?: () => void;
}

export const LoanNFTGallery: React.FC<LoanNFTGalleryProps> = ({
  userAddress = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
  onNFTMinted,
}) => {
  const [nfts, setNfts] = useState<LoanNFTItem[]>(DEFAULT_LOAN_NFTS);
  const [filterRole, setFilterRole] = useState<'All' | 'Borrower' | 'Lender'>('All');
  const [txLoading, setTxLoading] = useState<boolean>(false);
  const [txMessage, setTxMessage] = useState<string>('');

  const filteredNfts = nfts.filter((nft) => {
    if (filterRole === 'All') return true;
    return nft.role === filterRole;
  });

  const handleMintDualNFTs = async () => {
    setTxLoading(true);
    setTxMessage('Minting Borrower Loan NFT & Lender Loan NFT on Sepolia / Hardhat...');
    try {
      const loanIdStr = `loan-${Date.now().toString().slice(-4)}`;
      await mintDualLoanNFTs(
        loanIdStr,
        userAddress,
        '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
        '5000',
        1000,
        14,
        'ACTIVE'
      );

      const borrowerNft: LoanNFTItem = {
        tokenId: `NFT-${Date.now().toString().slice(-4)}A`,
        loanId: loanIdStr,
        role: 'Borrower',
        owner: userAddress,
        amount: '5,000 ABCD',
        interestApyBps: 1000,
        durationDays: 14,
        status: 'ACTIVE',
        mintedAt: 'Just now',
      };

      const lenderNft: LoanNFTItem = {
        tokenId: `NFT-${Date.now().toString().slice(-4)}B`,
        loanId: loanIdStr,
        role: 'Lender',
        owner: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
        amount: '5,000 ABCD',
        interestApyBps: 1000,
        durationDays: 14,
        status: 'ACTIVE',
        mintedAt: 'Just now',
      };

      setNfts([borrowerNft, lenderNft, ...nfts]);
      setTxMessage('Dual Loan NFTs (Borrower & Lender) minted successfully!');
      if (onNFTMinted) onNFTMinted();
    } catch (err) {
      console.error(err);
      setTxMessage('Failed to mint Loan NFTs.');
    } finally {
      setTxLoading(false);
    }
  };

  return (
    <div id="loan-nft-gallery" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 font-mono">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
            <span>Lending Protocol</span>
            <span className="text-slate-600">↓</span>
            <span>Step 6: Loan NFT Certificates</span>
          </div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2 mt-1">
            <Award className="w-5 h-5 text-purple-400" />
            Loan NFT Certificates (Borrower & Lender)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            On-chain ERC721 position tokens storing Loan ID, Amount, Interest APY, Duration, and Status.
          </p>
        </div>

        <button
          onClick={handleMintDualNFTs}
          disabled={txLoading}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold px-5 py-2.5 rounded-2xl text-xs shadow-lg shadow-purple-500/25 transition cursor-pointer disabled:opacity-50"
        >
          {txLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-purple-300" />}
          <span>Mint Dual Loan NFTs (Borrower & Lender)</span>
        </button>
      </div>

      {/* STATUS FEEDBACK */}
      {txMessage && (
        <div className="p-3.5 bg-purple-950/40 border border-purple-800/50 rounded-xl text-xs text-purple-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>{txMessage}</span>
          </div>
          <button onClick={() => setTxMessage('')} className="text-slate-500 hover:text-white cursor-pointer">✕</button>
        </div>
      )}

      {/* SUMMARY CARDS & FILTERS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-purple-400" /> Filter:
          </span>
          {(['All', 'Borrower', 'Lender'] as const).map((role) => (
            <button
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                filterRole === role
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25 border border-purple-500/40'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {role === 'All' ? 'All Certificates' : `${role} NFTs`}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400">
          Showing <strong className="text-white">{filteredNfts.length}</strong> Loan NFT Certificates
        </div>
      </div>

      {/* LOAN NFT CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
        {filteredNfts.map((nft) => {
          const isBorrower = nft.role === 'Borrower';

          return (
            <div
              key={nft.tokenId}
              className={`relative bg-slate-950 border rounded-3xl p-6 shadow-2xl space-y-4 transition-all hover:scale-[1.01] ${
                isBorrower
                  ? 'border-purple-500/30 hover:border-purple-500/60 bg-gradient-to-b from-slate-950 via-purple-950/10 to-slate-950'
                  : 'border-emerald-500/30 hover:border-emerald-500/60 bg-gradient-to-b from-slate-950 via-emerald-950/10 to-slate-950'
              }`}
            >
              {/* CARD TOP: ROLE BADGE & TOKEN ID */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                    isBorrower ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}>
                    {isBorrower ? 'B' : 'L'}
                  </div>
                  <div>
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${
                      isBorrower ? 'bg-purple-500/10 text-purple-300 border-purple-500/30' : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    }`}>
                      {nft.role} Certificate NFT
                    </span>
                    <div className="text-[10px] text-slate-500 mt-0.5">Minted {nft.mintedAt}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold text-white">{nft.tokenId}</div>
                  <span className="text-[10px] text-slate-500">ERC-721 Token</span>
                </div>
              </div>

              {/* 5 STORED METADATA FIELDS GRID */}
              <div className="bg-slate-900/90 border border-slate-800/80 p-4 rounded-2xl space-y-2.5 text-xs">
                {/* 1. LOAN ID */}
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">1. Loan ID:</span>
                  <span className="text-white font-bold">{nft.loanId}</span>
                </div>

                {/* 2. AMOUNT */}
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">2. Principal Amount:</span>
                  <span className="text-amber-400 font-extrabold">{nft.amount}</span>
                </div>

                {/* 3. INTEREST */}
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">3. Offered Interest:</span>
                  <span className="text-purple-400 font-bold">{(nft.interestApyBps / 100).toFixed(1)}% APY</span>
                </div>

                {/* 4. DURATION */}
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">4. Loan Duration:</span>
                  <span className="text-slate-200 font-bold">{nft.durationDays} Days</span>
                </div>

                {/* 5. STATUS */}
                <div className="flex justify-between items-center pt-1 border-t border-slate-800/80">
                  <span className="text-slate-400">5. Certificate Status:</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                    nft.status === 'ACTIVE'
                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      : 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                  }`}>
                    {nft.status}
                  </span>
                </div>
              </div>

              {/* CARD BOTTOM: OWNER & ETHERSCAN LINK */}
              <div className="flex items-center justify-between text-xs pt-1">
                <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                  Owner: <span className="text-slate-300 font-semibold">{nft.owner.substring(0, 6)}...{nft.owner.substring(nft.owner.length - 4)}</span>
                </div>

                <a
                  href={`https://sepolia.etherscan.io/nft/${nft.tokenId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-purple-400 hover:text-purple-300 hover:underline"
                >
                  <span>Etherscan</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};

export default LoanNFTGallery;
