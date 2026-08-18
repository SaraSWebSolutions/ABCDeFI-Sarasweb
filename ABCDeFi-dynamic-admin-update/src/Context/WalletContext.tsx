import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Contract, parseEther, parseUnits, formatUnits } from 'ethers';
import {
  connectWallet as connectWalletService,
  disconnectWallet as disconnectWalletService,
  autoReconnect,
  getEthBalance,
  getTokenBalance,
  setupEthereumListeners,
  checkNetwork,
  switchNetwork,
  getSigner,
  HARDHAT_CHAIN_ID,
  BSC_TESTNET_CHAIN_ID,
} from '../Services/wallet';
import { AuthService } from '../Services/authService';
import { CONTRACTS } from '../Config/contracts';
import CollateralVaultABI from '../abi/CollateralVault.json';

interface WalletContextType {
  address: string | null;
  shortAddress: string;
  isConnected: boolean;
  isConnecting: boolean;
  balanceBNB: string;
  balanceABCD: string;
  networkName: string;
  chain: string;
  chainId: bigint | null;
  isCorrectNetwork: boolean;
  balances: { ABCD: number; BNB: number; ETH: number; USDT: number; USDC: number };
  profile: { kycStatus: string } | null;
  isKycApproved: boolean;
  jwtToken: string | null;
  connectWallet: (type?: 'metamask' | 'walletconnect' | 'trust' | 'coinbase') => Promise<string | undefined>;
  disconnectWallet: () => void;
  loginWithSignature: () => Promise<string | null>;
  setKycStatus: (approved: boolean) => void;
  refreshBalances: () => Promise<void>;
  switchBscNetwork: () => Promise<void>;
  switchChain: (chainName?: string) => Promise<void>;
  depositCollateral: (token: string, amount: string) => Promise<any>;
  createLoan: (depositId: string, loanAmount: string, duration: number) => Promise<any>;
  fundLoan: (loanId: string) => Promise<any>;
  repayLoan: (loanId: string) => Promise<any>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [balanceBNB, setBalanceBNB] = useState('0');
  const [balanceABCD, setBalanceABCD] = useState('0');
  const [networkName, setNetworkName] = useState('Not Connected');
  const [chainId, setChainId] = useState<bigint | null>(null);
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);
  const [isKycApproved, setIsKycApproved] = useState(false);
  const [jwtToken, setJwtToken] = useState<string | null>(() => localStorage.getItem('abcdefi_jwt'));

  const refreshNetwork = useCallback(async () => {
    const result = await checkNetwork();
    setChainId(result.chainId);
    setNetworkName(result.networkName);
    setIsCorrectNetwork(result.isCorrect);
  }, []);

  const refreshBalances = useCallback(async () => {
    if (!address) return;
    try {
      const net = await checkNetwork();
      console.log("[WalletContext] Connected chain ID:", net.chainId ? net.chainId.toString() : "unknown");

      const [native, abcd] = await Promise.all([
        getEthBalance(undefined, address).catch((err) => {
          console.error("Native balance loading failed:", err);
          return "0";
        }),
        getTokenBalance(undefined, address).catch((err) => {
          console.error("Token balance loading failed:", err);
          return "0";
        }),
      ]);

      setBalanceBNB(Number(native).toFixed(6));
      setBalanceABCD(Number(abcd).toLocaleString(undefined, { maximumFractionDigits: 6 }));
    } catch (error) {
      console.error("Token balance loading failed:", error);
      setBalanceBNB("0");
      setBalanceABCD("0");
    }
  }, [address]);

  const connectWallet = async (type: 'metamask' | 'walletconnect' | 'trust' | 'coinbase' = 'metamask') => {
    setIsConnecting(true);
    try {
      const result = await connectWalletService(type);
      if (!result.address) throw new Error('No address returned from wallet provider');
      setAddress(result.address);
      setChainId(result.chainId);
      const network = await checkNetwork();
      setNetworkName(network.networkName);
      setIsCorrectNetwork(network.isCorrect);
      const [native, abcd] = await Promise.all([
        getEthBalance(result.provider ?? undefined, result.address),
        getTokenBalance(result.provider ?? undefined, result.address),
      ]);
      setBalanceBNB(Number(native).toFixed(6));
      setBalanceABCD(Number(abcd).toLocaleString(undefined, { maximumFractionDigits: 6 }));
      localStorage.setItem('abcdefi_connected_wallet', result.address);
      return result.address;
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    disconnectWalletService();
    setAddress(null);
    setBalanceBNB('0');
    setBalanceABCD('0');
    setNetworkName('Not Connected');
    setChainId(null);
    setIsCorrectNetwork(false);
    setJwtToken(null);
    localStorage.removeItem('abcdefi_connected_wallet');
  };

  const loginWithSignature = async () => {
    if (!address) await connectWallet('metamask');
    const currentAddress = address || localStorage.getItem('abcdefi_connected_wallet');
    if (!currentAddress) throw new Error('Wallet not connected');

    const challenge = await AuthService.walletLoginChallenge(currentAddress);
    if (!challenge?.nonce || !challenge?.message) throw new Error('Invalid wallet authentication challenge');

    const signer = await getSigner();
    const signature = await signer.signMessage(challenge.message);
    const result = await AuthService.walletLogin(currentAddress, signature, challenge.nonce);
    if (!result?.token) throw new Error('Backend did not issue an access token');

    setJwtToken(result.token);
    localStorage.setItem('abcdefi_jwt', result.token);
    return result.token;
  };

  const setKycStatus = (approved: boolean) => setIsKycApproved(approved);

  const switchBscNetwork = async () => {
    await switchNetwork(BSC_TESTNET_CHAIN_ID);
    await refreshNetwork();
  };

  const switchChain = async (chainName?: string) => {
    const target = chainName || 'Hardhat Local';
    if (target === 'Hardhat Local') await switchNetwork(HARDHAT_CHAIN_ID);
    else if (target === 'BNB Smart Chain Testnet' || target === 'BSC Testnet') await switchNetwork(BSC_TESTNET_CHAIN_ID);
    else throw new Error(`Unsupported network: ${target}`);
    await refreshNetwork();
    await refreshBalances();
  };

  const depositCollateral = async (tokenAddress: string, amount: string) => {
    if (!address) throw new Error('Wallet not connected');
    if (!isCorrectNetwork) throw new Error(`Please switch to the configured network (${networkName})`);
    if (!isKycApproved) throw new Error('KYC approval is required before depositing collateral');

    const signer = await getSigner();
    const vault = new Contract(CONTRACTS.collateralVault, CollateralVaultABI, signer);
    let tx;

    const native = tokenAddress.toLowerCase() === 'eth' || tokenAddress === '0x0000000000000000000000000000000000000000';
    if (native) {
      tx = await vault.depositETH(address, { value: parseEther(amount) });
    } else {
      const erc20 = new Contract(tokenAddress, [
        'function decimals() view returns (uint8)',
        'function allowance(address,address) view returns (uint256)',
        'function approve(address,uint256) returns (bool)',
      ], signer);
      const decimals = Number(await erc20.decimals());
      const parsed = parseUnits(amount, decimals);
      const allowance = await erc20.allowance(address, CONTRACTS.collateralVault);
      if (allowance < parsed) {
        const approval = await erc20.approve(CONTRACTS.collateralVault, parsed);
        await approval.wait();
      }
      tx = await vault.depositERC20(tokenAddress, address, parsed);
    }

    const receipt = await tx.wait();

    const token = localStorage.getItem('abcdefi_jwt');
    if (token) {
      const response = await fetch('/api/deposits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          token: tokenAddress,
          amount,
          walletAddress: address,
          txHash: receipt.hash,
          chainId: chainId ? Number(chainId) : undefined,
        }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.message || 'Blockchain deposit succeeded but backend recording failed');
      }
    }

    await refreshBalances();
    return receipt;
  };

  const createLoan = async () => {
    throw new Error('Use the LoanMarketplace flow to create a collateralized loan request.');
  };
  const fundLoan = async () => {
    throw new Error('Use the LoanMarketplace lender funding flow.');
  };
  const repayLoan = async () => {
    throw new Error('Use the EMIManager / LendingPool repayment flow.');
  };

  useEffect(() => {
    autoReconnect().then(async (result) => {
      if (!result) return;
      setAddress(result.address);
      await refreshNetwork();
      await refreshBalances();
    }).catch((error) => console.warn('Wallet auto-reconnect failed', error));
  }, [refreshBalances, refreshNetwork]);

  useEffect(() => {
    const cleanup = setupEthereumListeners(
      async (accounts: string[]) => {
        if (!accounts.length) {
          disconnectWallet();
          return;
        }
        setAddress(accounts[0]);
        await refreshNetwork();
        await refreshBalances();
      },
      async (_chainId: string) => {
        setChainId(null);
        await refreshNetwork();
        await refreshBalances();
      },
    );
    return cleanup;
  }, [refreshBalances, refreshNetwork]);

  const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '';
  const numericAbcd = Number(balanceABCD.replace(/,/g, '')) || 0;
  const numericBnb = Number(balanceBNB) || 0;

  return (
    <WalletContext.Provider value={{
      address,
      shortAddress,
      isConnected: Boolean(address),
      isConnecting,
      balanceBNB,
      balanceABCD,
      networkName,
      chain: networkName,
      chainId,
      isCorrectNetwork,
      balances: { ABCD: numericAbcd, BNB: numericBnb, ETH: numericBnb, USDT: 0, USDC: 0 },
      profile: { kycStatus: isKycApproved ? 'approved' : 'pending' },
      isKycApproved,
      jwtToken,
      connectWallet,
      disconnectWallet,
      loginWithSignature,
      setKycStatus,
      refreshBalances,
      switchBscNetwork,
      switchChain,
      depositCollateral,
      createLoan,
      fundLoan,
      repayLoan,
    }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used inside WalletProvider');
  return context;
};
