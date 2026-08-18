import { BrowserProvider, Contract, formatEther, Signer, Provider } from 'ethers';
import ABCDTokenABI from '../abi/ABCDToken.json';
import { CONTRACTS } from '../Config/contracts';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export const HARDHAT_CHAIN_ID = 31337n;
export const SEPOLIA_CHAIN_ID = 11155111n;
export const BSC_TESTNET_CHAIN_ID = 97n;
export const BSC_MAINNET_CHAIN_ID = 56n;

// Current frontend contract addresses are local deployment addresses.
// Switch this to BSC_TESTNET_CHAIN_ID only after a real BSC deployment.
const configuredChainId = Number((import.meta as any).env?.VITE_CHAIN_ID || HARDHAT_CHAIN_ID);
export const EXPECTED_CHAIN_ID = BigInt(configuredChainId);

let cachedProvider: BrowserProvider | null = null;
let cachedSigner: Signer | null = null;
let cachedAddress: string | null = null;

function injectedProvider() {
  if (typeof window === 'undefined') return null;
  if (!window.ethereum) return null;
  return window.ethereum.providers?.find?.((provider: any) => provider.isMetaMask)
    || window.ethereum;
}

export async function connectWallet(walletType: 'metamask' | 'walletconnect' | 'trust' | 'coinbase' = 'metamask') {
  if (walletType !== 'metamask') {
    throw new Error(`${walletType} wallet integration is not configured for this web build.`);
  }

  const ethereum = injectedProvider();
  if (!ethereum) throw new Error('MetaMask was not detected. Install MetaMask or use the configured wallet provider.');

  cachedProvider = new BrowserProvider(ethereum);
  const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
  if (!accounts?.length) throw new Error('No wallet account returned.');

  cachedAddress = accounts[0];
  cachedSigner = await cachedProvider.getSigner();
  let network = await cachedProvider.getNetwork();

  if (network.chainId !== EXPECTED_CHAIN_ID) {
    try {
      await switchNetwork(EXPECTED_CHAIN_ID);

      // MetaMask changed networks, so recreate provider & signer cache
      clearWalletCache();
      cachedProvider = new BrowserProvider(ethereum);
      cachedAddress = accounts[0];
      cachedSigner = await cachedProvider.getSigner();
      network = await cachedProvider.getNetwork();
    } catch (switchErr) {
      console.warn('[connectWallet] User declined or network switch failed:', switchErr);
    }
  }

  return {
    provider: cachedProvider,
    signer: cachedSigner,
    address: cachedAddress,
    walletType,
    chainId: network.chainId,
  };
}

export async function getProvider(): Promise<BrowserProvider> {
  if (cachedProvider) return cachedProvider;
  const ethereum = injectedProvider();
  if (!ethereum) throw new Error('Web3 provider not detected.');
  cachedProvider = new BrowserProvider(ethereum);
  return cachedProvider;
}

export async function getSigner(): Promise<Signer> {
  if (cachedSigner) return cachedSigner;
  const provider = await getProvider();
  const accounts = await provider.send('eth_accounts', []);
  if (!accounts?.length) throw new Error('Wallet is not connected.');
  cachedSigner = await provider.getSigner();
  cachedAddress = await cachedSigner.getAddress();
  return cachedSigner;
}

export async function getWalletAddress(): Promise<string> {
  if (cachedAddress) return cachedAddress;
  const address = await (await getSigner()).getAddress();
  cachedAddress = address;
  return address;
}

export async function signAuthChallenge(_userAddress: string, message: string): Promise<string> {
  const signer = await getSigner();
  return signer.signMessage(message);
}

export async function getEthBalance(provider?: BrowserProvider, address?: string): Promise<string> {
  try {
    const p = provider || await getProvider();
    const addr = address || await getWalletAddress();
    return formatEther(await p.getBalance(addr));
  } catch (error) {
    console.warn('[getEthBalance] Failed to fetch native balance:', error);
    return '0';
  }
}

export async function getTokenBalance(providerOrSigner?: BrowserProvider | Signer, userAddress?: string, tokenAddress?: string): Promise<string> {
  try {
    let provider: Provider | null = null;
    if (providerOrSigner) {
      if ('provider' in providerOrSigner && providerOrSigner.provider) {
        provider = providerOrSigner.provider;
      } else if ('getNetwork' in providerOrSigner) {
        provider = providerOrSigner as Provider;
      }
    }
    if (!provider) {
      provider = await getProvider();
    }

    const network = await provider.getNetwork();
    console.log('[getTokenBalance] Connected chain ID:', network.chainId.toString());

    const addr = userAddress || await getWalletAddress();
    const targetAddress = tokenAddress || CONTRACTS.token;
    if (!targetAddress || targetAddress === '0x0000000000000000000000000000000000000000') return '0';

    const code = await provider.getCode(targetAddress);
    if (!code || code === '0x' || code === '0x0') {
      console.warn(`[getTokenBalance] No contract found at ${targetAddress} on chain ${network.chainId}`);
      return '0';
    }

    const token = new Contract(targetAddress, ABCDTokenABI, providerOrSigner || provider);
    return formatEther(await token.balanceOf(addr));
  } catch (error) {
    console.error('Token balance loading failed:', error);
    return '0';
  }
}

export function getNetworkName(chainId: bigint): string {
  if (chainId === HARDHAT_CHAIN_ID) return 'Hardhat Local';
  if (chainId === SEPOLIA_CHAIN_ID) return 'Ethereum Sepolia';
  if (chainId === BSC_TESTNET_CHAIN_ID) return 'BNB Smart Chain Testnet';
  if (chainId === BSC_MAINNET_CHAIN_ID) return 'BNB Smart Chain Mainnet';
  return `Unknown Network (${chainId})`;
}

export async function checkNetwork(provider?: BrowserProvider) {
  const p = provider || await getProvider();
  const network = await p.getNetwork();
  return {
    chainId: network.chainId,
    networkName: getNetworkName(network.chainId),
    isCorrect: network.chainId === EXPECTED_CHAIN_ID,
  };
}

export async function switchNetwork(target: bigint | string = EXPECTED_CHAIN_ID) {
  const ethereum = injectedProvider();
  if (!ethereum) throw new Error('MetaMask was not detected.');

  const chainIdHex = typeof target === 'string'
    ? target
    : target === HARDHAT_CHAIN_ID ? '0x7a69'
      : target === SEPOLIA_CHAIN_ID ? '0xaa36a7'
        : target === BSC_TESTNET_CHAIN_ID ? '0x61'
          : target === BSC_MAINNET_CHAIN_ID ? '0x38' : null;

  if (!chainIdHex) throw new Error(`Unsupported network: ${String(target)}`);

  try {
    await ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: chainIdHex }] });
  } catch (error: any) {
    if (error.code !== 4902) throw error;

    if (chainIdHex === '0x7a69') {
      await ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: '0x7a69',
          chainName: 'Hardhat Local',
          nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
          rpcUrls: ['http://127.0.0.1:8545'],
        }],
      });
    } else if (chainIdHex === '0x61') {
      await ethereum.request({ method: 'wallet_addEthereumChain', params: [{ chainId: '0x61', chainName: 'BNB Smart Chain Testnet', nativeCurrency: { name: 'tBNB', symbol: 'tBNB', decimals: 18 }, rpcUrls: ['https://data-seed-prebsc-1-s1.binance.org:8545/'], blockExplorerUrls: ['https://testnet.bscscan.com'] }] });
    } else if (chainIdHex === '0x38') {
      await ethereum.request({ method: 'wallet_addEthereumChain', params: [{ chainId: '0x38', chainName: 'BNB Smart Chain', nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 }, rpcUrls: ['https://bsc-dataseed.binance.org/'], blockExplorerUrls: ['https://bscscan.com'] }] });
    } else if (chainIdHex === '0xaa36a7') {
      await ethereum.request({ method: 'wallet_addEthereumChain', params: [{ chainId: '0xaa36a7', chainName: 'Ethereum Sepolia', nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'], blockExplorerUrls: ['https://sepolia.etherscan.io'] }] });
    } else {
      throw error;
    }
  }

  clearWalletCache();
}

export function getTokenContract(signerOrProvider?: Signer | BrowserProvider, tokenAddress?: string) {
  return new Contract(tokenAddress || CONTRACTS.token, ABCDTokenABI, signerOrProvider || cachedSigner || cachedProvider);
}

export async function autoReconnect() {
  const ethereum = injectedProvider();
  if (!ethereum) return null;
  const accounts = await ethereum.request({ method: 'eth_accounts' });
  if (!accounts?.length) return null;

  cachedProvider = new BrowserProvider(ethereum);
  cachedAddress = accounts[0];
  cachedSigner = await cachedProvider.getSigner();
  const network = await cachedProvider.getNetwork();

  return {
    provider: cachedProvider,
    signer: cachedSigner,
    address: cachedAddress,
    walletType: 'metamask' as const,
    chainId: network.chainId,
  };
}

export function setupEthereumListeners(
  onAccountChanged?: (accounts: string[]) => void,
  onChainChanged?: (chainId: string) => void,
) {
  const ethereum = injectedProvider();
  if (!ethereum?.on) return () => {};

  const accountsChanged = (accounts: string[]) => {
    cachedSigner = null;
    cachedAddress = accounts[0] || null;
    if (!accounts.length) cachedProvider = null;
    onAccountChanged?.(accounts);
  };

  const chainChanged = (chainId: string) => {
    cachedProvider = null;
    cachedSigner = null;
    cachedAddress = null;
    onChainChanged?.(chainId);
  };

  ethereum.on('accountsChanged', accountsChanged);
  ethereum.on('chainChanged', chainChanged);

  return () => {
    ethereum.removeListener?.('accountsChanged', accountsChanged);
    ethereum.removeListener?.('chainChanged', chainChanged);
  };
}

export function clearWalletCache() {
  cachedProvider = null;
  cachedSigner = null;
  cachedAddress = null;
}

export function disconnectWallet() {
  clearWalletCache();
}
