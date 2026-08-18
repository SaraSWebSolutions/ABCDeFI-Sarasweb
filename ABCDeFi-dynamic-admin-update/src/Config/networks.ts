const env: Record<string, string | undefined> = (import.meta as any).env || {};
const ZERO = '0x0000000000000000000000000000000000000000';
const envAddress = (key: string) => env[key] || ZERO;

export interface NetworkConfig {
  chainId: number; name: string; currency: { name: string; symbol: string; decimals: number };
  rpcUrl: string; blockExplorerUrl: string; contracts: Record<string, string>;
}

const common = (prefix: string) => ({
  ABCDToken: envAddress(`${prefix}_ABCD_TOKEN`),
  Treasury: envAddress(`${prefix}_TREASURY`),
  TokenVesting: envAddress(`${prefix}_TOKEN_VESTING`),
  Presale: envAddress(`${prefix}_PRESALE`),
  StakingPool: envAddress(`${prefix}_STAKING`),
});

export const NETWORKS: Record<string, NetworkConfig> = {
  localhost: { chainId: 31337, name: 'Hardhat Local', currency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrl: env.VITE_RPC_URL || 'http://127.0.0.1:8545', blockExplorerUrl: '', contracts: common('VITE') },
  sepolia: { chainId: 11155111, name: 'Ethereum Sepolia Testnet', currency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 }, rpcUrl: env.VITE_SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com', blockExplorerUrl: 'https://sepolia.etherscan.io', contracts: common('VITE_SEPOLIA') },
  bscTestnet: { chainId: 97, name: 'BNB Smart Chain Testnet', currency: { name: 'tBNB', symbol: 'tBNB', decimals: 18 }, rpcUrl: env.VITE_BSC_TESTNET_RPC_URL || 'https://data-seed-prebsc-1-s1.binance.org:8545/', blockExplorerUrl: 'https://testnet.bscscan.com', contracts: common('VITE_BSC_TESTNET') },
  bscMainnet: { chainId: 56, name: 'BNB Smart Chain Mainnet', currency: { name: 'BNB', symbol: 'BNB', decimals: 18 }, rpcUrl: env.VITE_BSC_MAINNET_RPC_URL || 'https://bsc-dataseed.binance.org/', blockExplorerUrl: 'https://bscscan.com', contracts: common('VITE_BSC_MAINNET') },
};

export const DEFAULT_NETWORK = Object.values(NETWORKS).find(n => n.chainId === Number(env.VITE_CHAIN_ID)) || NETWORKS.bscTestnet;
