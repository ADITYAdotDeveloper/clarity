import React, { useState, useMemo } from 'react';
import { GlassContainer, OptionsInput, TrendingUpIcon, TrendingDownIcon, XIcon } from './components';

type TabType = 'SL' | 'PROFIT';

interface SLCalculatorProps {
  onExit: () => void;
}

const SLCalculator: React.FC<SLCalculatorProps> = ({ onExit }) => {
  // Navigation State
  const [activeTab, setActiveTab] = useState<TabType>('SL');

  // Shared Inputs
  const [optBuyPrice, setOptBuyPrice] = useState('');
  const [optQty, setOptQty] = useState('1');
  const [optLotSize, setOptLotSize] = useState('');
  
  // SL Specific Inputs
  const [optStopLossCap, setOptStopLossCap] = useState('');
  const [optSLPercent, setOptSLPercent] = useState('');

  // Profit Specific Inputs
  const [optCurrentPrice, setOptCurrentPrice] = useState('');
  
  // Profit Protection Inputs
  const [optProtectLevel, setOptProtectLevel] = useState('');
  const [optProtectPercent, setOptProtectPercent] = useState('');

  // --- Calculations ---

  // 1. Calculate Invested Amount (Common)
  const investedAmount = useMemo(() => {
    const buyPrice = parseFloat(optBuyPrice);
    const qty = parseFloat(optQty);
    const lotSize = parseFloat(optLotSize);

    if (isNaN(buyPrice) || isNaN(qty) || isNaN(lotSize) || qty <= 0 || lotSize <= 0) {
      return null;
    }
    
    return buyPrice * qty * lotSize;
  }, [optBuyPrice, optQty, optLotSize]);

  // 2. Calculate SL Results
  const calculateOptions = useMemo(() => {
    if (investedAmount === null) return null;

    const slCap = parseFloat(optStopLossCap);
    const lotSize = parseFloat(optLotSize);
    const qty = parseFloat(optQty);

    if (isNaN(slCap)) return null;

    const slOptionPrice = slCap / (lotSize * qty);
    const maxLoss = investedAmount - slCap;
    const lossPercent = (maxLoss / investedAmount) * 100;

    return { slOptionPrice, maxLoss, lossPercent };
  }, [investedAmount, optStopLossCap, optLotSize, optQty]);

  // 3. Calculate Profit Results
  const calculateProfit = useMemo(() => {
    if (investedAmount === null) return null;
    
    const currentPrice = parseFloat(optCurrentPrice);
    const lotSize = parseFloat(optLotSize);
    const qty = parseFloat(optQty);

    if (isNaN(currentPrice)) return null;

    const currentValue = currentPrice * lotSize * qty;
    const diff = currentValue - investedAmount;
    const diffPercent = (diff / investedAmount) * 100;

    return { currentValue, diff, diffPercent };
  }, [investedAmount, optCurrentPrice, optLotSize, optQty]);

  // 4. Calculate Protection Results
  const calculateProtection = useMemo(() => {
    if (!calculateProfit || calculateProfit.diff <= 0) return null;
    
    const level = parseFloat(optProtectLevel);
    const lotSize = parseFloat(optLotSize);
    const qty = parseFloat(optQty);
    
    if (isNaN(level) || isNaN(lotSize) || isNaN(qty)) return null;
    
    const protectedPrice = level / (lotSize * qty);
    
    // Calculate Secured Profit (Final Realized Profit if SL hit)
    // Formula: Protected Value (level) - Invested Amount
    if (investedAmount === null) return null;
    const securedProfit = level - investedAmount;
    const securedProfitPercent = (securedProfit / investedAmount) * 100;
    
    return { protectedPrice, protectedLevel: level, securedProfit, securedProfitPercent };
  }, [optProtectLevel, optLotSize, optQty, calculateProfit, investedAmount]);

  // --- Handlers ---

  const handleSLLevelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setOptStopLossCap(val);
    if (investedAmount && val !== '') {
        const level = parseFloat(val);
        if (!isNaN(level)) {
             const loss = investedAmount - level;
             const pct = (loss / investedAmount) * 100;
             setOptSLPercent(pct.toFixed(2));
             return;
        }
    }
    if (val === '') setOptSLPercent('');
  };

  const handleSLPercentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setOptSLPercent(val);
    if (investedAmount && val !== '') {
        const pct = parseFloat(val);
        if (!isNaN(pct)) {
            const level = investedAmount * (1 - pct / 100);
            setOptStopLossCap(level.toFixed(2));
            return;
        }
    }
    if (val === '') setOptStopLossCap('');
  };

  const handleProtectLevelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setOptProtectLevel(val);
    if (calculateProfit && val !== '') {
        const level = parseFloat(val);
        const current = calculateProfit.currentValue;
        if (!isNaN(level) && current > 0) {
             const drop = current - level;
             const pct = (drop / current) * 100;
             setOptProtectPercent(pct.toFixed(2));
             return;
        }
    }
    if (val === '') setOptProtectPercent('');
  };

  const handleProtectPercentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setOptProtectPercent(val);
    if (calculateProfit && val !== '') {
        const pct = parseFloat(val);
        const current = calculateProfit.currentValue;
        if (!isNaN(pct) && current > 0) {
            const level = current * (1 - pct / 100);
            setOptProtectLevel(level.toFixed(2));
            return;
        }
    }
    if (val === '') setOptProtectLevel('');
  };

  return (
    <>
      {/* Options Exit Button */}
      <div className="fixed top-6 right-6 z-50 transition-opacity duration-500 opacity-100">
        <button 
          onClick={onExit}
          className="w-10 h-10 rounded-full flex items-center justify-center text-ink hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
          aria-label="Exit Options"
        >
          <XIcon />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pt-[15vh] pb-[25vh] overscroll-contain animate-in fade-in slide-in-from-bottom-4 duration-700 relative z-10">
          <div className="max-w-sm mx-auto px-6 flex flex-col gap-6">
            
            {/* Common Inputs */}
            <div className="space-y-4">
               <OptionsInput label="Option Buy Price" value={optBuyPrice} onChange={(e) => setOptBuyPrice(e.target.value)} placeholder="e.g. 4.75" />
               <OptionsInput label="Lot Quantity" value={optQty} onChange={(e) => setOptQty(e.target.value)} placeholder="Default 1" />
               <OptionsInput label="Lot Size" value={optLotSize} onChange={(e) => setOptLotSize(e.target.value)} placeholder="e.g. 100" />
            </div>

            {/* Calculated Invested Amount */}
            <div className={`flex justify-between items-center px-2 transition-opacity duration-300 ${investedAmount !== null ? 'opacity-100' : 'opacity-0'}`}>
                 <span className="text-xs font-medium text-subtle uppercase tracking-wider">Invested Amount</span>
                 <span className="text-sm font-mono text-ink">
                    {investedAmount !== null ? investedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
                 </span>
            </div>

            {/* Tabs */}
            <div className="h-12 w-full mt-2">
                <GlassContainer className="w-full h-full rounded-xl p-1 flex relative">
                   <button 
                      onClick={() => setActiveTab('SL')}
                      className={`flex-1 flex items-center justify-center rounded-lg transition-all duration-300 ${activeTab === 'SL' ? 'bg-white/80 dark:bg-white/20 text-ink shadow-sm' : 'text-subtle hover:text-ink'}`}
                   >
                     <TrendingDownIcon />
                   </button>
                   <button 
                      onClick={() => setActiveTab('PROFIT')}
                      className={`flex-1 flex items-center justify-center rounded-lg transition-all duration-300 ${activeTab === 'PROFIT' ? 'bg-white/80 dark:bg-white/20 text-ink shadow-sm' : 'text-subtle hover:text-ink'}`}
                   >
                     <TrendingUpIcon />
                   </button>
                </GlassContainer>
            </div>

            {/* TAB CONTENT: SL */}
            {activeTab === 'SL' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-4">
                <div className="flex gap-3">
                   <OptionsInput label="SL Level (₹)" value={optStopLossCap} onChange={handleSLLevelChange} placeholder="Min. Capital" />
                   <OptionsInput label="SL %" value={optSLPercent} onChange={handleSLPercentChange} placeholder="Max % Loss" />
                </div>

                <div className={`mt-6 transition-all duration-500 ${calculateOptions ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-2'}`}>
                    {calculateOptions ? (
                      <GlassContainer className="rounded-2xl p-6 border-l-4 border-l-rose-400 dark:border-l-rose-600 flex flex-col gap-4">
                         <div>
                           <p className="text-xs text-subtle uppercase tracking-wider font-medium mb-1">Stop-Loss Option Price</p>
                           <p className="text-3xl font-mono font-medium text-ink">{calculateOptions.slOptionPrice.toFixed(2)}</p>
                         </div>
                         <div className="flex justify-between items-end border-t border-divider pt-3">
                            <div>
                                <p className="text-xs text-subtle uppercase tracking-wider font-medium mb-1">Absolute Loss</p>
                                <p className="text-xl font-mono text-rose-500 dark:text-rose-400">-{calculateOptions.maxLoss.toFixed(2)}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-subtle uppercase tracking-wider font-medium mb-1">Loss %</p>
                                <p className="text-xl font-mono text-rose-500 dark:text-rose-400">-{calculateOptions.lossPercent.toFixed(2)}%</p>
                            </div>
                         </div>
                      </GlassContainer>
                    ) : (
                      <div className="text-center py-8">
                         <p className="text-sm text-subtle/50 font-medium">Set SL Level or % to calculate</p>
                      </div>
                    )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: PROFIT */}
            {activeTab === 'PROFIT' && (
               <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-4">
                  <OptionsInput label="Current Option Price" value={optCurrentPrice} onChange={(e) => setOptCurrentPrice(e.target.value)} placeholder="e.g. 5.50" />
                  
                  <div className={`mt-6 transition-all duration-500 ${calculateProfit ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-2'}`}>
                    {calculateProfit ? (
                      <>
                        <GlassContainer className={`rounded-2xl p-6 border-l-4 flex flex-col gap-4 ${calculateProfit.diff >= 0 ? 'border-l-emerald-400 dark:border-l-emerald-600' : 'border-l-rose-400 dark:border-l-rose-600'}`}>
                           <div>
                             <p className="text-xs text-subtle uppercase tracking-wider font-medium mb-1">Current Value</p>
                             <p className="text-3xl font-mono font-medium text-ink">{calculateProfit.currentValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                           </div>
                           <div className="flex justify-between items-end border-t border-divider pt-3">
                              <div>
                                  <p className="text-xs text-subtle uppercase tracking-wider font-medium mb-1">{calculateProfit.diff >= 0 ? 'Profit' : 'Loss'}</p>
                                  <p className={`text-xl font-mono ${calculateProfit.diff >= 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                                      {calculateProfit.diff >= 0 ? '+' : ''}{calculateProfit.diff.toFixed(2)}
                                  </p>
                              </div>
                              <div className="text-right">
                                  <p className="text-xs text-subtle uppercase tracking-wider font-medium mb-1">Profit %</p>
                                  <p className={`text-xl font-mono ${calculateProfit.diff >= 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                                      {calculateProfit.diff >= 0 ? '+' : ''}{calculateProfit.diffPercent.toFixed(2)}%
                                  </p>
                              </div>
                           </div>
                        </GlassContainer>

                        {/* PROFIT PROTECTION - Only visible when there is profit */}
                        {calculateProfit.diff > 0 && (
                            <div className="mt-8 pt-6 border-t border-divider animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <h3 className="text-xs text-subtle font-medium uppercase tracking-wider mb-4 opacity-70">Profit Protection</h3>
                                <div className="flex gap-3 mb-6">
                                   <OptionsInput label="Protection Level (₹)" value={optProtectLevel} onChange={handleProtectLevelChange} placeholder="Min. Capital" />
                                   <OptionsInput label="Protection %" value={optProtectPercent} onChange={handleProtectPercentChange} placeholder="Max % Drop" />
                                </div>
                                {calculateProtection && (
                                   <GlassContainer className="px-5 py-4 rounded-xl border-l-4 border-l-sky-400 dark:border-l-sky-600 flex flex-col gap-3">
                                        <div>
                                           <p className="text-xs text-subtle uppercase tracking-wider font-medium mb-1">Protected Option Price</p>
                                           <p className="text-2xl font-mono font-medium text-ink">{calculateProtection.protectedPrice.toFixed(2)}</p>
                                        </div>

                                        {/* Derived Insight: Secured Profit */}
                                        <div className="flex justify-between items-center py-2 border-t border-dashed border-divider">
                                             <span className="text-xs text-subtle font-medium uppercase tracking-wider">Secured Profit</span>
                                             <div className="text-right font-mono text-sm text-ink/80">
                                                <span>{calculateProtection.securedProfit >= 0 ? '+' : ''}{calculateProtection.securedProfit.toFixed(2)}</span>
                                                <span className="mx-2 text-subtle/50">|</span>
                                                <span>{calculateProtection.securedProfitPercent >= 0 ? '+' : ''}{calculateProtection.securedProfitPercent.toFixed(2)}%</span>
                                             </div>
                                        </div>

                                        <p className="text-xs text-subtle/80 leading-relaxed">
                                            From here, this much value is protected.
                                        </p>
                                   </GlassContainer>
                                )}
                            </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-8">
                         <p className="text-sm text-subtle/50 font-medium">Enter current price to view profit</p>
                      </div>
                    )}
                </div>
               </div>
            )}

          </div>
        </div>
    </>
  );
};

export default SLCalculator;