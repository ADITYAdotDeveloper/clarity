import React from 'react';

// --- Styled Components ---

export const GlassContainer = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => (
  <div 
    onClick={onClick}
    className={`
      backdrop-blur-xl bg-white/40 dark:bg-black/40
      border border-white/40 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.03)]
      transition-all duration-500 ease-out
      ${className}
    `}
  >
    {children}
  </div>
);

export const OptionsInput = ({ label, value, onChange, placeholder }: { label: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, placeholder: string }) => (
  <div className="flex flex-col gap-2 w-full">
    <label className="text-xs text-subtle font-medium uppercase tracking-wider pl-1">{label}</label>
    <GlassContainer className="rounded-xl px-4 py-3 flex items-center">
      <input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="bg-transparent w-full text-lg text-ink outline-none placeholder-zinc-300 dark:placeholder-zinc-700 font-mono"
        autoComplete="off"
        autoCorrect="off"
      />
    </GlassContainer>
  </div>
);

// --- Icons ---

export const TrendingUpIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

export const TrendingDownIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
    <polyline points="17 18 23 18 23 12" />
  </svg>
);

export const XIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
);
