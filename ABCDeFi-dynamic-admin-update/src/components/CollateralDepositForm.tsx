import React, { useState } from 'react';
import { useWallet } from '../Context/WalletContext';
import { CONTRACTS } from '../Config/contracts';

const SUPPORTED_TOKENS = [
  { symbol: 'ETH', address: '0x0000000000000000000000000000000000000000' },
  { symbol: 'USDC', address: (import.meta as any).env?.VITE_USDC_ADDRESS || CONTRACTS.token } // Defaulting to ABCDeFi test token if USDC not provided
];

export const CollateralDepositForm: React.FC = () => {
  const { depositCollateral, isConnected, isKycApproved } = useWallet();
  const [amount, setAmount] = useState('');
  const [token, setToken] = useState(SUPPORTED_TOKENS[0].address);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    
    setError(null);
    setTxHash(null);
    setLoading(true);

    try {
      const tx = await depositCollateral(token, amount);
      setTxHash(tx.hash);
      setAmount('');
    } catch (err: any) {
      setError(err.message || 'Deposit failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return <div className="p-4 bg-gray-800 rounded text-center text-white">Please connect your wallet to deposit collateral.</div>;
  }

  if (!isKycApproved) {
    return <div className="p-4 bg-yellow-900 rounded text-center text-white">Please complete KYC to enable deposits.</div>;
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg text-white max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Deposit Collateral</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Asset</label>
          <select 
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full bg-gray-700 rounded border border-gray-600 px-3 py-2 text-white"
          >
            {SUPPORTED_TOKENS.map(t => (
              <option key={t.symbol} value={t.address}>{t.symbol}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Amount</label>
          <input 
            type="number"
            step="0.0001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-gray-700 rounded border border-gray-600 px-3 py-2 text-white"
            placeholder="0.00"
          />
        </div>

        {error && <div className="text-red-500 text-sm">{error}</div>}
        
        {txHash && (
          <div className="text-green-500 text-sm break-all">
            Transaction Submitted: {txHash}
          </div>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className={`w-full py-2 px-4 rounded font-bold ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {loading ? 'Processing...' : 'Deposit'}
        </button>
      </form>
    </div>
  );
};
