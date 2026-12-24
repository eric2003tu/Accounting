'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Bell, CalendarDays, ChevronDown, Home, LogOut, Menu, PanelLeftClose, PanelLeftOpen, RotateCcw, Settings, User } from 'lucide-react';
import { useNotifications } from '@/app/notifications/useNotifications';
import { clearAuth, displayName, getCurrentUser, initials, SESSION_EVENT, type User as AppUser } from '@/app/lib/clients/appClient';
import { resetDemoData } from '@/app/lib/demo/db';
import { titleFor, type WorkspaceConfig } from './config';

type HeaderProps = {
  config: WorkspaceConfig;
  sidebarOpen: boolean;
  onToggleSidebarAction: () => void;
  onOpenMobileSidebarAction: () => void;
};

function fiscalPeriod(date: Date) {
  return `FY${date.getFullYear()} · Q${Math.floor(date.getMonth() / 3) + 1}`;
}

export default function Header({ config, sidebarOpen, onToggleSidebarAction, onOpenMobileSidebarAction }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { unreadCount } = useNotifications(config.audience);
  const [user, setUser] = useState<AppUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setUser(getCurrentUser());
    sync();
    setNow(new Date());
    window.addEventListener(SESSION_EVENT, sync);
    return () => window.removeEventListener(SESSION_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const title = titleFor(config, pathname);
  const isNormal = config.base === '/normal';

  const logout = () => {
    clearAuth();
    router.push('/login');
  };

  const reset = () => {
    if (!window.confirm('Reset all demo data in this browser? Everything you created or changed will be replaced by the original sample records.')) return;
    resetDemoData();
    clearAuth();
    router.push('/login');
  };

  return (
    <header
      data-dashboard-header
      className="sticky top-0 z-30 flex h-16 flex-none items-center justify-between gap-3 border-b border-ink-200/80 bg-white/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8"
    >
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebarAction}
          className="rounded-lg p-2 text-ink-600 transition hover:bg-ink-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onToggleSidebarAction}
          className="hidden rounded-lg p-2 text-ink-500 transition hover:bg-ink-100 hover:text-ink-800 lg:block"
          aria-label={sidebarOpen ? 'Collapse navigation' : 'Expand navigation'}
        >
          {sidebarOpen ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeftOpen className="h-5 w-5" />}
        </button>
        <div className="min-w-0">
          <p key={title} className="truncate font-display text-lg font-semibold tracking-tight text-ink-900 animate-slide-in-left sm:text-xl">
            {title}
          </p>
          {now && (
            <p className="hidden items-center gap-1.5 font-mono text-[11px] text-ink-500 sm:flex">
              <CalendarDays className="h-3 w-3" />
              {now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              <span className="text-ink-300">/</span>
              {fiscalPeriod(now)}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3">
        <span className="hidden items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-700 md:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
          Demo data
        </span>

        <Link
          href={`${config.base}/notifications`}
          className="relative rounded-xl p-2.5 text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
          aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-debit-600 px-1 font-mono text-[10px] font-semibold text-white ring-2 ring-white animate-pop">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Link>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-xl border border-transparent py-1.5 pl-1.5 pr-2 transition hover:border-ink-200 hover:bg-white"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-ledger-700 to-ledger-900 font-mono text-xs font-semibold text-paper shadow-inner">
              {initials(user) || '··'}
            </span>
            <span className="hidden text-left sm:block">
              <span className="block max-w-[10rem] truncate text-sm font-semibold text-ink-900">{displayName(user, config.roleLabel)}</span>
              <span className="block text-[11px] text-ink-500">{config.roleLabel}</span>
            </span>
            <ChevronDown className={`h-4 w-4 text-ink-400 transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 z-50 mt-2 w-72 origin-top-right overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-[0_24px_60px_-20px_rgba(12,19,16,0.45)] animate-pop"
            >
              <div className="border-b border-ink-100 bg-ledger-paper px-4 py-4">
                <p className="truncate text-sm font-semibold text-ink-900">{displayName(user, config.roleLabel)}</p>
                <p className="truncate text-xs text-ink-500">{user?.email}</p>
                <span className="mt-2 inline-flex rounded-full bg-ledger-100 px-2 py-0.5 text-[11px] font-semibold text-ledger-800">{config.roleLabel}</span>
              </div>
              <div className="p-1.5">
                <MenuLink href={`${config.base}/profile`} icon={User} label="Profile" onClick={() => setMenuOpen(false)} />
                <MenuLink href={`${config.base}/settings`} icon={Settings} label="Settings" onClick={() => setMenuOpen(false)} />
                {isNormal && <MenuLink href="/normal/apply-owner" icon={Home} label="Become an owner" onClick={() => setMenuOpen(false)} />}
                <MenuLink href="/" icon={Home} label="Back to website" onClick={() => setMenuOpen(false)} />
              </div>
              <div className="border-t border-ink-100 p-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={reset}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-700 transition hover:bg-gold-50 hover:text-gold-800"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset demo data
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={logout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-debit-700 transition hover:bg-debit-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function MenuLink({ href, icon: Icon, label, onClick }: { href: string; icon: typeof User; label: string; onClick: () => void }) {
  return (
    <Link href={href} role="menuitem" onClick={onClick} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-700 transition hover:bg-ink-50 hover:text-ink-950">
      <Icon className="h-4 w-4 text-ledger-600" />
      {label}
    </Link>
  );
}
