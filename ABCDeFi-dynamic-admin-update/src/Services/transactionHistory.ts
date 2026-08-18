// ============================================================================
// Step 1 – Database Schema: Transactions Table
// ============================================================================

export interface TransactionRecord {
  id: string;
  txHash: string;
  userAddress: string;
  type:
    | 'Token Transfer'
    | 'Buy Token'
    | 'Stake'
    | 'Unstake'
    | 'Claim Reward'
    | 'Borrow'
    | 'Repay'
    | 'Deposit Collateral'
    | 'Release Collateral'
    | 'NFT Mint'
    | 'NFT Purchase'
    | 'Referral Reward';
  amount: string;
  token: string;
  status: 'Completed' | 'Pending' | 'Failed';
  loanId?: string;
  nftId?: string;
  blockNumber: number;
  timestamp: string;
  network: string;
}

// SQL DDL Schema Definition for relational database backend (PostgreSQL / SQLite)
export const TRANSACTIONS_TABLE_SQL_SCHEMA = `
CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(64) PRIMARY KEY,
    txHash VARCHAR(66) NOT NULL,
    userAddress VARCHAR(42) NOT NULL,
    type VARCHAR(32) NOT NULL,
    amount VARCHAR(64) NOT NULL,
    token VARCHAR(16) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'Completed',
    loanId VARCHAR(64),
    nftId VARCHAR(64),
    blockNumber BIGINT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    network VARCHAR(32) NOT NULL DEFAULT 'Sepolia'
);

CREATE INDEX idx_transactions_userAddress ON transactions(userAddress);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_blockNumber ON transactions(blockNumber);
`;

// Initial Mock Dataset satisfying all 12 fields
export const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    id: 'tx-1001',
    txHash: '0x3a4b9c1f8e7d6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b',
    userAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    type: 'Buy Token',
    amount: '25,000 ABCD',
    token: 'ABCD',
    status: 'Completed',
    loanId: undefined,
    nftId: undefined,
    blockNumber: 5824102,
    timestamp: '2026-07-30 11:20:15',
    network: 'Sepolia',
  },
  {
    id: 'tx-1002',
    txHash: '0x4b5c0d2e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2',
    userAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    type: 'Stake',
    amount: '10,000 ABCD',
    token: 'ABCD',
    status: 'Completed',
    loanId: undefined,
    nftId: undefined,
    blockNumber: 5824150,
    timestamp: '2026-07-30 10:14:02',
    network: 'Sepolia',
  },
  {
    id: 'tx-1003',
    txHash: '0x5c6d1e3f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3',
    userAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    type: 'Borrow',
    amount: '2,500 USDC',
    token: 'USDC',
    status: 'Completed',
    loanId: 'LOAN-104',
    nftId: 'BORROWER-NFT-104',
    blockNumber: 5824210,
    timestamp: '2026-07-30 09:45:30',
    network: 'Sepolia',
  },
  {
    id: 'tx-1004',
    txHash: '0x6d7e2f4a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4',
    userAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    type: 'Deposit Collateral',
    amount: '5.0 ETH',
    token: 'ETH',
    status: 'Completed',
    loanId: 'LOAN-104',
    nftId: undefined,
    blockNumber: 5824209,
    timestamp: '2026-07-30 09:44:12',
    network: 'Sepolia',
  },
  {
    id: 'tx-1005',
    txHash: '0x7e8f3a5b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5',
    userAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    type: 'NFT Mint',
    amount: '1 Legion NFT',
    token: 'NFT',
    status: 'Completed',
    loanId: undefined,
    nftId: 'LEGION-NFT-088',
    blockNumber: 5824300,
    timestamp: '2026-07-29 18:30:00',
    network: 'Sepolia',
  },
  {
    id: 'tx-1006',
    txHash: '0x8f9a4b6c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6',
    userAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    type: 'Claim Reward',
    amount: '450 ABCD',
    token: 'ABCD',
    status: 'Completed',
    loanId: undefined,
    nftId: undefined,
    blockNumber: 5824355,
    timestamp: '2026-07-29 14:15:22',
    network: 'Sepolia',
  },
  {
    id: 'tx-1007',
    txHash: '0x9a0b5c7d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7',
    userAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    type: 'Referral Reward',
    amount: '1,200 ABCD',
    token: 'ABCD',
    status: 'Completed',
    loanId: undefined,
    nftId: undefined,
    blockNumber: 5824410,
    timestamp: '2026-07-28 20:05:40',
    network: 'Sepolia',
  },
  {
    id: 'tx-1008',
    txHash: '0xa1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
    userAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    type: 'Token Transfer',
    amount: '5,000 ABCD',
    token: 'ABCD',
    status: 'Completed',
    loanId: undefined,
    nftId: undefined,
    blockNumber: 5824490,
    timestamp: '2026-07-28 12:00:00',
    network: 'Sepolia',
  },
];

// Helper Service Functions
export async function getTransactions(): Promise<TransactionRecord[]> {
  return INITIAL_TRANSACTIONS;
}

export async function addTransaction(newTx: Omit<TransactionRecord, 'id'>): Promise<TransactionRecord> {
  const txRecord: TransactionRecord = {
    ...newTx,
    id: `tx-${Date.now()}`,
  };
  INITIAL_TRANSACTIONS.unshift(txRecord);
  return txRecord;
}
