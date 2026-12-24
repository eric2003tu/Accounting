'use client';

import React from 'react';
import { type LucideIcon } from 'lucide-react';

interface QuickActionButtonProps {
  icon: LucideIcon;
  label: string;
  description?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  className?: string;
}

export default function QuickActionButton({ icon: Icon, label, description, onClick, variant = 'secondary', className = '' }: QuickActionButtonProps) {
  const primary = variant === 'primary';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col items-center gap-2 rounded-2xl border p-4 text-center transition-all duration-300 ease-ledger hover:-translate-y-0.5 ${
        primary
          ? 'border-ledger-800 bg-ledger-800 text-paper hover:bg-ledger-700 hover:shadow-[0_16px_30px_-18px_rgba(14,63,43,0.8)]'
          : 'border-ink-200 bg-white text-ink-900 hover:border-ledger-200 hover:bg-ledger-50'
      } ${className}`}
    >
      <Icon className={`h-6 w-6 transition-transform duration-300 group-hover:scale-110 ${primary ? 'text-gold-300' : 'text-ledger-600'}`} />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="mt-1 block text-xs opacity-75">{description}</span>}
      </span>
    </button>
  );
}
