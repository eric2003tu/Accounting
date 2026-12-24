import Link from 'next/link';

type LogoMarkProps = {
  className?: string;
  /** Draws the T-account strokes in on mount. */
  animated?: boolean;
};

/** The AccPlan mark: a T-account, with debit lines in green and credit lines in gold. */
export function LogoMark({ className = 'h-9 w-9', animated = false }: LogoMarkProps) {
  const draw = animated ? 'animate-draw' : '';
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-ledger-900" />
      <g fill="none" strokeLinecap="round">
        <path d="M7.5 9.5h17M16 9.5v14" stroke="#f3f5ef" strokeWidth="2.6" pathLength={1} strokeDasharray="1" className={draw} />
        <path d="M9 15h4M9 19.5h4" stroke="#74c99d" strokeWidth="2.2" pathLength={1} strokeDasharray="1" className={`${draw} anim-delay-300`} />
        <path d="M19 15h4M19 19.5h4" stroke="#dfbf5e" strokeWidth="2.2" pathLength={1} strokeDasharray="1" className={`${draw} anim-delay-500`} />
      </g>
    </svg>
  );
}

type LogoProps = {
  href?: string;
  tone?: 'ink' | 'paper';
  caption?: string;
  className?: string;
  animated?: boolean;
};

export default function Logo({ href = '/', tone = 'ink', caption, className = '', animated }: LogoProps) {
  const text = tone === 'paper' ? 'text-paper' : 'text-ink-900';
  const sub = tone === 'paper' ? 'text-ink-300' : 'text-ink-500';

  return (
    <Link href={href} className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="AccPlan home">
      <LogoMark animated={animated} className="h-9 w-9 shrink-0 transition-transform duration-500 ease-[var(--ease-stamp)] group-hover:-rotate-6 group-hover:scale-105" />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.35rem] font-semibold tracking-tight ${text}`}>
          Acc<span className="text-ledger-500">Plan</span>
        </span>
        {caption && <span className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] ${sub}`}>{caption}</span>}
      </span>
    </Link>
  );
}
