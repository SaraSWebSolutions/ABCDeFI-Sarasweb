// src/Services/contractProvider.ts
import { ethers } from 'ethers';

// Load environment variables (ensure .env includes these)
const RPC_URL = (import.meta as any).env?.VITE_RPC_URL || 'http://127.0.0.1:8545'; // Hardhat or local node
const ADMIN_PRIVATE_KEY = (import.meta as any).env?.VITE_ADMIN_PRIVATE_KEY || '';

if (!ADMIN_PRIVATE_KEY) {
  console.warn('ADMIN_PRIVATE_KEY not set. Contract interactions will fail.');
}

// Provider & signer
export const provider = new ethers.JsonRpcProvider(RPC_URL);
export const signer = ADMIN_PRIVATE_KEY ? new ethers.Wallet(ADMIN_PRIVATE_KEY, provider) : null;

export function getContract(address: string, abi: any) {
  if (!signer) throw new Error('Signer not configured');
  return new ethers.Contract(address, abi, signer);
}
