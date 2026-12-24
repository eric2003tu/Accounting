type TickerEntry = { ref: string; label: string; amount: number };

const DEFAULT_ENTRIES: TickerEntry[] = [
  { ref: 'INV-1042', label: 'Kigali Tech Solutions', amount: 4797 },
  { ref: 'PO-0318', label: 'Dell Rwanda', amount: -6000 },
  { ref: 'INV-1043', label: 'Rwanda Fresh Foods', amount: 3750 },
  { ref: 'PAY-0221', label: 'Salaries · June', amount: -12400 },
  { ref: 'INV-1044', label: 'Mountain View Construction', amount: 6600 },
  { ref: 'JE-0090', label: 'Depreciation', amount: -820 },
  { ref: 'INV-1045', label: 'Kigali City Council', amount: 5000 },
  { ref: 'PO-0319', label: 'Cementco Ltd', amount: -3000 },
  { ref: 'LN-0007', label: 'Loan repayment received', amount: 2500 },
  { ref: 'EXP-0512', label: 'Utilities', amount: -640 },
];

function money(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', currencySign: 'accounting', maximumFractionDigits: 0 }).format(n);
}

type TickerProps = {
  entries?: TickerEntry[];
  tone?: 'dark' | 'light';
  className?: string;
};

/** A slow, endless strip of journal entries, like adding-machine tape. Pauses on hover. */
export default function Ticker({ entries = DEFAULT_ENTRIES, tone = 'light', className = '' }: TickerProps) {
  const row = [...entries, ...entries];
  const base = tone === 'dark' ? 'border-white/10 bg-ink-950 text-ink-300' : 'border-ink-200 bg-white text-ink-600';
  const refTone = tone === 'dark' ? 'text-ink-400' : 'text-ink-400';

  return (
    <div className={`group relative overflow-hidden border-y ${base} ${className}`} aria-label="Recent journal entries" role="marquee">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[var(--ticker-fade)] to-transparent" style={{ ['--ticker-fade' as string]: tone === 'dark' ? '#0c1310' : '#ffffff' }} />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[var(--ticker-fade)] to-transparent" style={{ ['--ticker-fade' as string]: tone === 'dark' ? '#0c1310' : '#ffffff' }} />
      <ul className="flex w-max animate-ticker items-center gap-10 py-3 font-mono text-[13px] group-hover:[animation-play-state:paused]">
        {row.map((entry, index) => (
          <li key={`${entry.ref}-${index}`} className="flex items-center gap-3 whitespace-nowrap" aria-hidden={index >= entries.length}>
            <span className={refTone}>{entry.ref}</span>
            <span>{entry.label}</span>
            <span className={`font-semibold ${entry.amount >= 0 ? 'text-ledger-500' : 'text-debit-500'}`}>
              {entry.amount >= 0 ? 'Dr ' : 'Cr '}
              {money(entry.amount)}
            </span>
            <span className="text-gold-500">◆</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
