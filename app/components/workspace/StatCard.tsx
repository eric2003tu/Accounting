'use client';

import React from 'react';
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import AnimatedNumber from '@/app/components/ui/AnimatedNumber';

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  onClick?: () => void;
}

/** A headline figure with a double "total" rule underneath, as on a printed statement. */
export default function StatCard({ title, value, description, icon: Icon, trend, className = '', onClick }: StatCardProps) {
  const interactive = Boolean(onClick);
  const Wrapper = interactive ? 'button' : 'div';

  return (
    <Wrapper
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={`group surface relative w-full overflow-hidden p-5 text-left transition-all duration-300 ease-ledger hover:-translate-y-1 hover:border-ledger-200 hover:shadow-[0_22px_44px_-22px_rgba(14,63,43,0.45)] sm:p-6 ${className}`}
    >
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[130%] bg-gradient-to-r from-transparent via-gold-100/70 to-transparent opacity-0 transition-opacity group-hover:animate-sheen group-hover:opacity-100" />
      <div className="relative flex items-start justify-between gap-4">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">{title}</p>
        <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-ledger-50 text-ledger-700 ring-1 ring-ledger-100 transition-all duration-300 group-hover:rotate-[-6deg] group-hover:bg-ledger-700 group-hover:text-paper">
          <Icon className="h-5 w-5" />
        </span>
      </div>

      <div className="relative mt-3">
        <p className="font-display text-[1.9rem] font-semibold leading-none tracking-tight text-ink-950">
          <AnimatedNumber value={value} />
        </p>
        <span className="mt-2 block h-[5px] w-16 border-y border-ink-900/70 transition-all duration-500 ease-ledger group-hover:w-28" aria-hidden />
      </div>

      <div className="relative mt-3 flex flex-wrap items-center gap-2">
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
              trend.isPositive ? 'bg-ledger-50 text-ledger-700' : 'bg-debit-50 text-debit-700'
            }`}
          >
            {trend.isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(trend.value).toFixed(1)}%
          </span>
        )}
        {description && <p className="text-xs text-ink-500">{description}</p>}
      </div>
    </Wrapper>
  );
}
