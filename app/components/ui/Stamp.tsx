type StampProps = {
  children: React.ReactNode;
  tone?: 'ledger' | 'debit' | 'gold' | 'ink';
  className?: string;
  /** Plays the rubber-stamp thump on mount. */
  animate?: boolean;
};

const tones = {
  ledger: 'border-ledger-600 text-ledger-600',
  debit: 'border-debit-600 text-debit-600',
  gold: 'border-gold-600 text-gold-600',
  ink: 'border-ink-700 text-ink-700',
};

/** A rotated rubber stamp, e.g. PAID, BALANCED, APPROVED. */
export default function Stamp({ children, tone = 'ledger', className = '', animate = true }: StampProps) {
  return (
    <span
      className={`inline-flex select-none items-center gap-1.5 rounded-md border-[3px] border-double px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.28em] opacity-90 mix-blend-multiply ${tones[tone]} ${animate ? 'animate-stamp' : '-rotate-[10deg]'} ${className}`}
    >
      {children}
    </span>
  );
}
