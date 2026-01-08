import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CENTER_MESSAGES, FOOTER_QUOTES } from './constants';
import SLCalculator from './SLCalculator';
import { GlassContainer } from './components';

// --- Types ---
interface PriceRow {
  percentage: number;
  price: number;
}

// --- Helpers ---
const getRandomItem = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

const formatPrice = (price: number, reference: number): string => {
  const isLarge = reference > 1000;
  const isSmall = reference < 1;
  const isVerySmall = reference < 0.01;

  if (isVerySmall) return price.toFixed(6);
  if (isSmall) return price.toFixed(4);
  if (isLarge) return price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  
  return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// --- Icons ---

const RefreshIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const LargeSearchIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const CenterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

const SunIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);

const CalculatorIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M8 12h.01" />
    <path d="M12 12h.01" />
    <path d="M16 12h.01" />
    <path d="M8 16h.01" />
    <path d="M12 16h.01" />
    <path d="M16 16h.01" />
  </svg>
);


// --- Components ---

const CenterMessage = ({ message, isCollapsed }: { message: string; isCollapsed: boolean }) => (
  <div 
    className={`fixed left-0 right-0 z-30 transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] flex justify-center items-center text-center pointer-events-none
      ${isCollapsed 
        ? 'top-0 h-[12vh] opacity-60 bg-gradient-to-b from-paper via-paper/90 to-transparent px-24' 
        : 'top-[40%] -translate-y-1/2 opacity-100 px-8'}`} // Positioned at 40%
  >
    <h1 className={`font-medium tracking-tight text-ink transition-all duration-1000 max-w-2xl
      ${isCollapsed ? 'text-sm' : 'text-2xl md:text-3xl leading-tight'}`}>
      {message}
    </h1>
  </div>
);

const FooterQuote = ({ quote, visible }: { quote: string, visible: boolean }) => (
  <div className={`fixed bottom-0 left-0 right-0 h-[20vh] flex items-center justify-center bg-gradient-to-t from-paper via-paper to-transparent z-10 pointer-events-none transition-opacity duration-1000 ${visible ? 'opacity-100' : 'opacity-0'}`}>
    <p className="text-center text-sm text-subtle/80 font-medium leading-relaxed max-w-lg mx-auto px-8">
      {quote}
    </p>
  </div>
);

const PriceRowDisplay = React.memo(({ item, reference }: { item: PriceRow; reference: number }) => {
  const isReference = item.percentage === 0;
  const isPositive = item.percentage > 0;
  
  return (
    <div 
      id={`row-${item.percentage}`}
      className={`flex justify-between items-center py-4 px-6 border-b border-divider transition-colors duration-500
      ${isReference ? 'bg-zinc-100/50 dark:bg-zinc-800/50' : 'bg-transparent'}`}
    >
      <div className={`text-sm font-medium w-20 ${isReference ? 'text-ink' : 'text-subtle'}`}>
        {isReference ? 'REF' : `${isPositive ? '+' : ''}${item.percentage}%`}
      </div>
      <div className={`text-lg font-mono tracking-tight ${isReference ? 'font-bold text-ink' : 'text-subtle'}`}>
        {formatPrice(item.price, reference)}
      </div>
    </div>
  );
});

// --- Main App ---

const App: React.FC = () => {
  // State
  const [centerMessage] = useState(() => getRandomItem(CENTER_MESSAGES));
  const [footerQuote] = useState(() => getRandomItem(FOOTER_QUOTES));
  const [isLocating, setIsLocating] = useState(false);
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Interaction State
  const [inputValue, setInputValue] = useState<string>('');
  const [referencePrice, setReferencePrice] = useState<number | null>(null);
  const [locatorValue, setLocatorValue] = useState<string>('');
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Options Mode State
  const [isOptionsMode, setIsOptionsMode] = useState(false);
  
  // Refs
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const zeroRef = useRef<HTMLDivElement>(null);

  // Theme Effect
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
      document.body.classList.add('dark'); // For Tailwind
    } else {
      document.body.classList.remove('dark-mode');
      document.body.classList.remove('dark'); // For Tailwind
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);

  // Generate Price Ladder Data
  const priceData = useMemo(() => {
    if (referencePrice === null) return [];
    
    const rows: PriceRow[] = [];
    
    // Generate negative percentages (-99% down to -1%)
    for (let i = 99; i >= 1; i--) {
        rows.push({ percentage: -i, price: referencePrice * (1 - i / 100) });
    }
    
    // Zero / Reference
    rows.push({ percentage: 0, price: referencePrice });
    
    // Positives
    for (let i = 1; i <= 1000; i++) {
        rows.push({ percentage: i, price: referencePrice * (1 + i / 100) });
    }
    
    return rows;
  }, [referencePrice]);


  // Effects
  
  // Scroll to 0% when reference price is first set
  useEffect(() => {
    if (referencePrice !== null && zeroRef.current) {
        requestAnimationFrame(() => {
           zeroRef.current?.scrollIntoView({ behavior: 'auto', block: 'center' });
        });
    }
  }, [referencePrice]);

  // Handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setInputValue(val);
    }
  };

  const handleMainSubmit = () => {
    const val = parseFloat(inputValue);
    if (!isNaN(val) && val > 0) {
        setReferencePrice(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          handleMainSubmit();
      }
  };

  const handleLocatorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setLocatorValue(val);
    }
  };

  const handleLocatorSearch = () => {
      if (!referencePrice) return;
      
      const target = parseFloat(locatorValue);
      if (isNaN(target) || target <= 0) return;

      setIsLocating(true);
      setTimeout(() => setIsLocating(false), 300);

      const diff = ((target - referencePrice) / referencePrice) * 100;
      let roundedPercent = Math.round(diff);
      
      if (roundedPercent < -99) roundedPercent = -99;
      if (roundedPercent > 1000) roundedPercent = 1000;
      
      const element = document.getElementById(`row-${roundedPercent}`);
      if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
  };

  const handleRevertToCenter = () => {
    if (zeroRef.current) {
        zeroRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleReset = () => {
    setInputValue('');
    setReferencePrice(null);
    setLocatorValue('');
    setIsInputFocused(false);
  };


  const hasValue = referencePrice !== null;
  const isHome = !hasValue && !isOptionsMode;

  return (
    <div className="min-h-screen bg-paper text-ink font-sans selection:bg-zinc-200 overflow-hidden flex flex-col relative transition-colors duration-700">
      
      {/* Monochrome Fluid Background */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-b from-zinc-50 via-zinc-200 to-zinc-50 dark:from-black dark:via-zinc-900 dark:to-black bg-[length:100%_200%] animate-fluid-vertical opacity-60 dark:opacity-40" />

      {/* Theme Toggle - Home Screen Only (Top Right) */}
      <div className={`fixed top-6 right-6 z-50 transition-opacity duration-500 ${isHome ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <button 
          onClick={toggleTheme}
          className="w-10 h-10 rounded-full flex items-center justify-center text-ink hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
          aria-label="Toggle Theme"
        >
          {isDarkMode ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>

      {/* Options Navigation Button - Home Screen Only (Top Left) */}
      <div className={`fixed top-6 left-6 z-50 transition-opacity duration-500 ${isHome ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
         <button
            onClick={() => setIsOptionsMode(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 dark:bg-black/20 text-subtle hover:text-ink hover:bg-white/80 dark:hover:bg-white/10 transition-all duration-300 backdrop-blur-sm group border border-transparent hover:border-white/20"
         >
            <CalculatorIcon />
            <span className="text-sm font-medium tracking-wide">SL</span>
         </button>
      </div>

      {/* Persistent Message - Collapsed in Ladder OR Options Mode */}
      <CenterMessage message={centerMessage} isCollapsed={hasValue || isOptionsMode} />

      {/* HOME STATE: Centered Layout */}
      <div className={`absolute left-0 right-0 z-20 flex flex-col items-center justify-center transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]
        ${isHome 
          ? 'top-[60%] opacity-100 scale-100 translate-y-0' 
          : 'top-[50%] opacity-0 pointer-events-none scale-90 -translate-y-8'}`}>
         
         {/* Liquid Gradient Input Container */}
         <div className="relative p-[1.5px] rounded-full overflow-hidden w-fit mx-auto group">
            <div 
              className={`absolute inset-0 bg-gradient-to-r from-zinc-200 via-zinc-800 to-zinc-200 bg-[length:200%_auto] opacity-80 
              ${isInputFocused ? 'animate-border-flow-fast' : 'animate-border-flow'}`}
            />
            <div className="relative flex items-center gap-3 px-6 py-3 rounded-full bg-white dark:bg-zinc-900 backdrop-blur-md transition-colors duration-500">
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={inputValue}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  className="bg-transparent text-center font-light text-ink placeholder-zinc-200 dark:placeholder-zinc-700 outline-none text-4xl md:text-5xl w-40 md:w-52 transition-all"
                  autoComplete="off"
                  autoCorrect="off"
                />
                <button 
                  onClick={handleMainSubmit}
                  className={`text-zinc-400 hover:text-ink transition-all duration-300 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 ${inputValue ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'}`}
                  aria-label="Calculate"
                >
                    <LargeSearchIcon />
                </button>
            </div>
         </div>

      </div>

      {/* OPTIONS CALCULATOR PAGE - IMPORTED MODULE */}
      {isOptionsMode && (
          <SLCalculator onExit={() => setIsOptionsMode(false)} />
      )}

      {/* LADDER STATE: Ladder (Only if NOT in Options Mode) */}
      {hasValue && !isOptionsMode && (
        <div 
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto no-scrollbar pt-[15vh] pb-[30vh] overscroll-contain animate-in fade-in duration-1000 relative z-10"
        >
            <div className="max-w-md mx-auto">
                {priceData.map((item) => (
                    <div key={item.percentage} ref={item.percentage === 0 ? zeroRef : null}>
                        <PriceRowDisplay item={item} reference={referencePrice!} />
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* FLOATING CONTROLS (LADDER ONLY) */}
      
      {/* 1. Locator (Top Right) */}
      <GlassContainer 
        className={`fixed top-[15%] right-6 z-40 rounded-full flex items-center h-12 md:h-14 px-1.5 gap-1 
          ${hasValue && !isOptionsMode ? 'translate-y-0 opacity-100' : '-translate-y-12 opacity-0 pointer-events-none'}`}
      >
           <input 
              type="text"
              inputMode="decimal"
              placeholder="Locate..."
              value={locatorValue}
              onChange={handleLocatorChange}
              className="bg-transparent text-sm w-24 text-center outline-none text-ink placeholder-subtle/80 font-medium px-2"
           />
           <button 
              onClick={handleLocatorSearch}
              className={`w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center text-ink/80 hover:bg-white/40 dark:hover:bg-white/10 transition-all duration-300 active:scale-95 ${isLocating ? 'bg-white/60 dark:bg-white/20 scale-95' : ''}`}
           >
              <SearchIcon />
           </button>
      </GlassContainer>

      {/* 2 & 3. Bottom Controls (Re-center & Refresh) */}
      <div className={`fixed bottom-[22vh] left-0 right-0 z-40 px-8 flex items-end justify-between pointer-events-none transition-all duration-1000 
         ${hasValue && !isOptionsMode ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        
        {/* Re-center Button */}
        <GlassContainer
          onClick={handleRevertToCenter}
          className="pointer-events-auto w-14 h-14 rounded-full flex items-center justify-center hover:scale-105 hover:bg-white/30 dark:hover:bg-white/10 active:scale-95 cursor-pointer text-ink/80 hover:text-ink"
        >
          <CenterIcon />
        </GlassContainer>

        {/* Reset Button */}
        <GlassContainer
          onClick={handleReset}
          className="pointer-events-auto w-14 h-14 rounded-full flex items-center justify-center hover:scale-105 hover:bg-white/30 dark:hover:bg-white/10 active:scale-95 cursor-pointer text-ink/80 hover:text-ink"
        >
          <RefreshIcon />
        </GlassContainer>

      </div>

      {/* Footer Quote Area - Visible in Home (Small), Ladder (Big), Options (Big) */}
      
      {/* Small Home Quote */}
      {isHome && (
        <div className="absolute bottom-10 left-0 right-0 fade-in px-8">
             <p className="text-center text-xs text-subtle font-medium leading-relaxed max-w-md mx-auto">
              {footerQuote}
            </p>
        </div>
      )}
      
      {/* Active Footer (20vh) - Visible in Ladder AND Options Mode */}
      <FooterQuote quote={footerQuote} visible={hasValue || isOptionsMode} />

    </div>
  );
};

export default App;