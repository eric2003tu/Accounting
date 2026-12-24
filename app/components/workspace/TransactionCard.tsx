'use client';

import React from 'react';
import { ChevronRight, type LucideIcon } from 'lucide-react';
import { formatDate, formatMoney } from '@/app/lib/format';

interface TransactionCardProps {
  icon: LucideIcon;
  category: string;
  description: string;
  amount: number;
  date: string;
  type: 'income' | 'expense';
  className?: string;
  onClick?: () => void;
}

/** One journal line: money in is a green debit to cash, money out a red credit. */
export default function TransactionCard({ icon: Icon, category, description, amount, date, type, className = '', onClick }: TransactionCardProps) {
  const isIncome = type === 'income';
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-xl border border-ink-200 bg-white px-4 py-3.5 text-left transition-all duration-200 hover:border-ink-300 hover:shadow-[0_14px_30px_-20px_rgba(12,19,16,0.5)] ${className}`}
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${isIncome ? 'bg-ledger-500' : 'bg-debit-500'} origin-top transition-transform duration-300 group-hover:scale-y-100 scale-y-50`} />
      <span className={`grid h-10 w-10 flex-none place-items-center rounded-xl ${isIncome ? 'bg-ledger-50 text-ledger-700' : 'bg-debit-50 text-debit-600'}`}>
        <Icon className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-ink-900">{category}</p>
          <span className={`rounded px-1.5 py-px font-mono text-[10px] font-semibold uppercase tracking-wider ${isIncome ? 'bg-ledger-50 text-ledger-700' : 'bg-debit-50 text-debit-700'}`}>
            {isIncome ? 'Dr' : 'Cr'}
          </span>
        </div>
        <p className="truncate text-xs text-ink-500">{description}</p>
      </div>

      <div className="flex flex-none flex-col items-end gap-0.5">
        <p className={`figures font-mono text-sm font-semibold ${isIncome ? 'text-ledger-700' : 'text-debit-600'}`}>
          {isIncome ? '+' : '−'}
          {formatMoney(Math.abs(amount))}
        </p>
        <p className="font-mono text-[11px] text-ink-400">{formatDate(date)}</p>
      </div>

      {onClick && <ChevronRight className="h-4 w-4 flex-none text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-600" />}
    </Wrapper>
  );
}
