'use client';

import React from 'react';

interface SummaryCardProps {
  title: string;
  items: {
    label: string;
    value: string | number;
    color?: 'text-slate-900' | 'text-green-600' | 'text-red-600' | 'text-amber-600';
  }[];
  className?: string;
  footer?: string;
}

/** A small statement: dotted leaders between label and figure, ruled like ledger paper. */
export default function SummaryCard({ title, items, className = '', footer }: SummaryCardProps) {
  return (
    <div className={`surface relative overflow-hidden ${className}`}>
      <div className="border-b border-ink-100 bg-ledger-950 px-6 py-4 text-paper">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
      </div>
      <div className="bg-ledger-paper bg-ledger-margin px-6 py-2 pl-[76px]">
        {items.map((item, index) => (
          <div key={item.label} className="flex h-8 items-end gap-2 animate-type-line" style={{ animationDelay: `${index * 90}ms` }}>
            <p className="text-sm text-ink-600">{item.label}</p>
            <span className="mb-1.5 flex-1 border-b border-dotted border-ink-300" aria-hidden />
            <p className={`figures font-mono text-sm font-semibold ${item.color || 'text-ink-900'}`}>{item.value}</p>
          </div>
        ))}
      </div>
      {footer && <p className="border-t border-ink-100 bg-white px-6 py-3 text-xs text-ink-500">{footer}</p>}
    </div>
  );
}
