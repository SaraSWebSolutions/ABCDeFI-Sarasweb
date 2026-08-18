import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  DollarSign,
  Calculator,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Loader2,
  AlertCircle,
  Coins,
  Check,
  Sparkles,
  Zap,
} from 'lucide-react';
import { calculateEmiDetails, payLoanEmi } from '../Services/lending';

export interface EmiScheduleRow {
  installmentNumber: number;
  dueDate: string;
  principalPortion: string;
  interestPortion: string;
  totalEmi: string;
  status: 'Paid' | 'Next Due' | 'Upcoming';
}

interface EMISystemProps {
  onEmiPaid?: () => void;
}

export const EMISystem: React.FC<EMISystemProps> = ({ onEmiPaid }) => {
  // Calculator State
  const [calcPrincipal, setCalcPrincipal] = useState<string>('12500');
  const [calcApyBps, setCalcApyBps] = useState<number>(1200); // 12.0%
  const [calcMonths, setCalcMonths] = useState<number>(6);

  // Active Loan EMI State
  const [activeEmiLoan, setActiveEmiLoan] = useState({
    loanId: 'loan-102',
    principal: 12500,
    monthlyEmi: '2,156.45',
    nextPaymentDate: 'Aug 28, 2026',
    paidEmis: 2,
    totalEmis: 6,
    remainingEmis: 4,
    autoInterestAccrued: '41.67',
    remainingBalance: '8,625.80',
  });

  const [txLoading, setTxLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Live EMI Calculator calculation
  const calculatedEmi = calculateEmiDetails(
    parseFloat(calcPrincipal) || 0,
    calcApyBps,
    calcMonths
  );

  // Generate Amortization Schedule
  const amortizationSchedule: EmiScheduleRow[] = Array.from({ length: calcMonths }, (_, idx) => {
    const installmentNum = idx + 1;
    const date = new Date();
    date.setMonth(date.getMonth() + idx);
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const monthlyInterest = (calculatedEmi.totalInterest / calcMonths).toFixed(2);
    const monthlyPrincipal = (calculatedEmi.monthlyEmi - parseFloat(monthlyInterest)).toFixed(2);

    let status: 'Paid' | 'Next Due' | 'Upcoming' = 'Upcoming';
    if (installmentNum <= activeEmiLoan.paidEmis) {
      status = 'Paid';
    } else if (installmentNum === activeEmiLoan.paidEmis + 1) {
      status = 'Next Due';
    }

    return {
      installmentNumber: installmentNum,
      dueDate: dateStr,
      principalPortion: `${monthlyPrincipal} ABCD`,
      interestPortion: `${monthlyInterest} ABCD`,
      totalEmi: `${calculatedEmi.monthlyEmi.toLocaleString()} ABCD`,
      status,
    };
  });

  // Pay EMI Handler
  const handlePayEmi = async () => {
    if (activeEmiLoan.remainingEmis <= 0) return;
    setTxLoading(true);
    setStatusMessage('Submitting Monthly EMI Payment transaction to Web3 network...');
    try {
      await payLoanEmi(activeEmiLoan.loanId);

      const nextPaid = activeEmiLoan.paidEmis + 1;
      const nextRemaining = activeEmiLoan.totalEmis - nextPaid;
      const parsedRemBal = Math.max(0, parseFloat(activeEmiLoan.remainingBalance.replace(/,/g, '')) - parseFloat(activeEmiLoan.monthlyEmi.replace(/,/g, '')));

      const nextDateObj = new Date();
      nextDateObj.setDate(nextDateObj.getDate() + 30);
      const nextDateStr = nextDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      setActiveEmiLoan({
        ...activeEmiLoan,
        paidEmis: nextPaid,
        remainingEmis: nextRemaining,
        nextPaymentDate: nextRemaining > 0 ? nextDateStr : 'Loan Settled',
        remainingBalance: parsedRemBal.toFixed(2),
      });

      setStatusMessage(`Successfully paid Monthly EMI installment #${nextPaid}!`);
      if (onEmiPaid) onEmiPaid();
    } catch (err) {
      console.error(err);
      setStatusMessage('Failed to submit EMI payment transaction.');
    } finally {
      setTxLoading(false);
    }
  };

  return (
    <div id="emi-system" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <span>Lending Protocol</span>
            <span className="text-slate-600">↓</span>
            <span>EMI & Auto Interest System</span>
          </div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2 mt-1">
            <Calculator className="w-5 h-5 text-emerald-400" />
            Equated Monthly Installment (EMI) Dashboard
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time monthly installment calculation, auto interest accrual engine, and EMI payment schedule.
          </p>
        </div>

        <button
          onClick={handlePayEmi}
          disabled={txLoading || activeEmiLoan.remainingEmis <= 0}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-6 py-2.5 rounded-2xl text-xs shadow-lg shadow-emerald-500/25 transition cursor-pointer disabled:opacity-50"
        >
          {txLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Coins className="w-4 h-4" />}
          <span>Pay Monthly EMI ({activeEmiLoan.monthlyEmi} ABCD)</span>
        </button>
      </div>

      {/* STATUS FEEDBACK */}
      {statusMessage && (
        <div className="p-3.5 bg-emerald-950/40 border border-emerald-800/50 rounded-xl text-xs font-mono text-emerald-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage('')} className="text-slate-500 hover:text-white cursor-pointer">✕</button>
        </div>
      )}

      {/* 5 EMI DASHBOARD METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* 1. MONTHLY EMI */}
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl">
          <div className="text-[11px] font-mono uppercase text-slate-400">1. Monthly EMI</div>
          <div className="text-base font-extrabold text-emerald-400 font-mono mt-1">{activeEmiLoan.monthlyEmi} ABCD</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Per Month Installment</div>
        </div>

        {/* 2. NEXT PAYMENT DATE */}
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl">
          <div className="text-[11px] font-mono uppercase text-slate-400">2. Next Payment Date</div>
          <div className="text-base font-extrabold text-indigo-300 font-mono mt-1 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>{activeEmiLoan.nextPaymentDate}</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">30-Day Installment Cycle</div>
        </div>

        {/* 3. PAID EMIS */}
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl">
          <div className="text-[11px] font-mono uppercase text-slate-400">3. Paid EMIs</div>
          <div className="text-base font-extrabold text-teal-400 font-mono mt-1">
            {activeEmiLoan.paidEmis} / {activeEmiLoan.totalEmis} Paid
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">{( (activeEmiLoan.paidEmis / activeEmiLoan.totalEmis) * 100 ).toFixed(0)}% Completed</div>
        </div>

        {/* 4. REMAINING EMIS */}
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl">
          <div className="text-[11px] font-mono uppercase text-slate-400">4. Remaining EMIs</div>
          <div className="text-base font-extrabold text-amber-400 font-mono mt-1">{activeEmiLoan.remainingEmis} EMIs</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Remaining Tenure</div>
        </div>

        {/* 5. AUTO INTEREST CALCULATION */}
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl col-span-2 sm:col-span-1">
          <div className="text-[11px] font-mono uppercase text-slate-400">5. Auto Accrued Interest</div>
          <div className="text-base font-extrabold text-purple-400 font-mono mt-1">{activeEmiLoan.autoInterestAccrued} ABCD</div>
          <div className="text-[10px] text-slate-500 mt-0.5">12.0% APY Real-time Engine</div>
        </div>
      </div>

      {/* EMI REPAYMENT PROGRESS BAR */}
      <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-2">
        <div className="flex justify-between items-center text-xs font-mono">
          <span className="text-slate-300 font-bold">Loan Repayment Progress</span>
          <span className="text-emerald-400 font-bold">
            {activeEmiLoan.paidEmis} of {activeEmiLoan.totalEmis} Monthly Installments Settled
          </span>
        </div>
        <div className="w-full h-3 bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${(activeEmiLoan.paidEmis / activeEmiLoan.totalEmis) * 100}%` }}
          />
        </div>
      </div>

      {/* INTERACTIVE EMI CALCULATOR & AMORTIZATION TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        
        {/* LEFT COLUMN: INTERACTIVE EMI CALCULATOR */}
        <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-3xl space-y-4 font-mono">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Calculator className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Interactive EMI Calculator</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Loan Principal (ABCD)</label>
              <input
                type="number"
                value={calcPrincipal}
                onChange={(e) => setCalcPrincipal(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Interest APY Rate (%)</label>
              <select
                value={calcApyBps}
                onChange={(e) => setCalcApyBps(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-emerald-500"
              >
                <option value={500}>5.0% APY</option>
                <option value={800}>8.0% APY</option>
                <option value={1000}>10.0% APY</option>
                <option value={1200}>12.0% APY (Standard)</option>
                <option value={1500}>15.0% APY</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Tenure (Months)</label>
              <div className="grid grid-cols-4 gap-2">
                {[3, 6, 12, 24].map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setCalcMonths(m)}
                    className={`py-1.5 rounded-xl border text-center text-xs transition cursor-pointer ${
                      calcMonths === m
                        ? 'bg-emerald-600 text-white font-bold border-emerald-500'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>

            {/* Calculated Breakdown Results */}
            <div className="bg-slate-900 border border-emerald-500/20 p-4 rounded-2xl space-y-2 text-[11px] mt-4">
              <div className="flex justify-between text-slate-400">
                <span>Calculated Monthly EMI:</span>
                <span className="text-emerald-400 font-extrabold text-xs">{calculatedEmi.monthlyEmi.toLocaleString()} ABCD</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total Interest Payable:</span>
                <span className="text-purple-400 font-bold">{calculatedEmi.totalInterest.toLocaleString()} ABCD</span>
              </div>
              <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                <span>Total Repayment Amount:</span>
                <span className="text-amber-400 font-extrabold text-xs">{calculatedEmi.totalPayable.toLocaleString()} ABCD</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: AMORTIZATION SCHEDULE TABLE */}
        <div className="lg:col-span-2 bg-slate-950/80 border border-slate-800 p-5 rounded-3xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              EMI Amortization & Repayment Schedule
            </h3>
            <span className="text-xs text-slate-400 font-mono">{calcMonths} Installment Schedule</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                  <th className="py-2 px-3">#</th>
                  <th className="py-2 px-3">Due Date</th>
                  <th className="py-2 px-3">Principal</th>
                  <th className="py-2 px-3">Interest</th>
                  <th className="py-2 px-3">Total EMI</th>
                  <th className="py-2 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {amortizationSchedule.map((row) => (
                  <tr key={row.installmentNumber} className="hover:bg-slate-900/60 transition">
                    <td className="py-2.5 px-3 font-bold text-white">#{row.installmentNumber}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.dueDate}</td>
                    <td className="py-2.5 px-3 text-slate-400">{row.principalPortion}</td>
                    <td className="py-2.5 px-3 text-purple-400">{row.interestPortion}</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold">{row.totalEmi}</td>
                    <td className="py-2.5 px-3 text-right">
                      {row.status === 'Paid' && (
                        <span className="px-2 py-0.5 text-[10px] rounded font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                          Paid ✓
                        </span>
                      )}
                      {row.status === 'Next Due' && (
                        <span className="px-2 py-0.5 text-[10px] rounded font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30 animate-pulse">
                          Next Due
                        </span>
                      )}
                      {row.status === 'Upcoming' && (
                        <span className="px-2 py-0.5 text-[10px] rounded font-bold bg-slate-800 text-slate-400 border border-slate-700">
                          Upcoming
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};

export default EMISystem;
