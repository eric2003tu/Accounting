/**
 * Number formatting in accounting style. Negative amounts are shown in
 * parentheses, e.g. ($1,250.00), the way financial statements print losses.
 */

const CURRENCY = 'USD';

export function formatMoney(
  value: number,
  options: { decimals?: number; compact?: boolean; signed?: boolean; currency?: string } = {},
): string {
  const { decimals = 2, compact = false, signed = false, currency = CURRENCY } = options;
  const safe = Number.isFinite(value) ? value : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencySign: 'accounting',
    notation: compact ? 'compact' : 'standard',
    minimumFractionDigits: compact ? 0 : decimals,
    maximumFractionDigits: compact ? 1 : decimals,
  }).format(safe);
  return signed && safe > 0 ? `+${formatted}` : formatted;
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number, decimals = 1): string {
  return `${(Number.isFinite(value) ? value : 0).toFixed(decimals)}%`;
}

export function formatDate(value: string | Date | null | undefined, style: 'short' | 'long' = 'short'): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value.length === 10 ? `${value}T00:00:00` : value) : value;
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', style === 'long'
    ? { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }
    : { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Parses "$1,234.50", "12.5%" or "(1,200)" into a number; anything else becomes 0. */
export function toNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const negative = /^\s*\(.*\)\s*$/.test(value) || value.trim().startsWith('-');
    const parsed = Number(value.replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(parsed)) return 0;
    return negative ? -parsed : parsed;
  }
  return 0;
}

/** Tailwind text color for an amount: ledger green in the black, debit red in the red. */
export function toneOf(value: number): string {
  if (value > 0) return 'text-ledger-700';
  if (value < 0) return 'text-debit-600';
  return 'text-ink-700';
}
