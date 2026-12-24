'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Logo from '@/app/components/brand/Logo';
import { businessClient } from '@/app/lib/apiClients';
import { isActivePath, type NavItem, type WorkspaceConfig } from './config';

type SidebarProps = {
  config: WorkspaceConfig;
  isOpen: boolean;
  mobileOpen: boolean;
  onCloseAction: () => void;
};

/** Resolves runtime nav targets, such as the one business a manager runs. */
function useResolvedSections(config: WorkspaceConfig) {
  const needsManaged = config.sections.some((s) => s.items.some((i) => i.dynamic === 'managed-business'));
  const [managedPath, setManagedPath] = useState<string | null>(null);

  useEffect(() => {
    if (!needsManaged) return;
    let alive = true;
    businessClient
      .getManaged()
      .then((list) => {
        if (alive && list.length === 1) setManagedPath(`${config.base}/businesses/${list[0].id}`);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [needsManaged, config.base]);

  return config.sections.map((section) => ({
    ...section,
    items: section.items.map((item) => (item.dynamic === 'managed-business' && managedPath ? { ...item, path: managedPath } : item)),
  }));
}

export default function Sidebar({ config, isOpen, mobileOpen, onCloseAction }: SidebarProps) {
  const pathname = usePathname();
  const sections = useResolvedSections(config);
  const expanded = isOpen || mobileOpen;

  return (
    <>
      <button
        type="button"
        aria-label="Close navigation"
        tabIndex={mobileOpen ? 0 : -1}
        onClick={onCloseAction}
        className={`fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        data-dashboard-sidebar
        aria-label="Workspace navigation"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 flex-col overflow-hidden bg-ledger-950 text-ink-200 shadow-2xl transition-[transform,width] duration-300 ease-ledger lg:static lg:z-auto lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isOpen ? 'lg:w-64' : 'lg:w-[4.75rem]'}`}
      >
        <div className="pointer-events-none absolute inset-0 bg-ledger-grid opacity-60" />
        <div className="pointer-events-none absolute -left-20 top-1/3 h-64 w-64 rounded-full bg-ledger-500/10 blur-3xl" />

        <div className="relative flex h-16 flex-none items-center justify-between border-b border-white/10 px-4">
          {expanded ? (
            <Logo href={config.base} tone="paper" caption={config.caption} />
          ) : (
            <Logo href={config.base} tone="paper" className="[&>span:last-child]:hidden" />
          )}
          <button
            type="button"
            onClick={onCloseAction}
            className="rounded-lg p-2 text-ink-300 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="relative min-h-0 flex-1 overflow-y-auto px-3 py-5">
          {sections.map((section, sectionIndex) => (
            <div key={section.label} className={sectionIndex ? 'mt-6' : ''}>
              {expanded ? (
                <p className="mb-2 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-400/80">{section.label}</p>
              ) : (
                sectionIndex > 0 && <div className="mx-auto mb-3 h-px w-8 bg-white/10" />
              )}
              <ul className="space-y-1">
                {section.items.map((item) => (
                  <SidebarLink
                    key={item.name}
                    item={item}
                    active={isActivePath(pathname, item)}
                    expanded={expanded}
                    onNavigate={onCloseAction}
                  />
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="relative flex-none border-t border-white/10 p-3">
          <div className={`flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5 ${expanded ? '' : 'justify-center'}`}>
            <span className="relative flex h-2.5 w-2.5 flex-none">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ledger-400 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-ledger-400" />
            </span>
            {expanded && (
              <p className="text-xs leading-tight text-ink-300">
                <span className="block font-semibold text-ink-100">Books balanced</span>
                Demo data · stored in this browser
              </p>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

function SidebarLink({ item, active, expanded, onNavigate }: { item: NavItem; active: boolean; expanded: boolean; onNavigate: () => void }) {
  const Icon = item.icon;
  return (
    <li>
      <Link
        href={item.path}
        onClick={onNavigate}
        title={expanded ? undefined : item.name}
        aria-current={active ? 'page' : undefined}
        className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
          expanded ? '' : 'justify-center'
        } ${active ? 'bg-white/[0.09] text-white' : 'text-ink-300 hover:bg-white/[0.05] hover:text-white'}`}
      >
        <span
          className={`absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-gold-400 transition-transform duration-300 ease-stamp ${
            active ? 'scale-y-100' : 'scale-y-0'
          }`}
        />
        <Icon
          className={`h-[18px] w-[18px] flex-none transition-colors duration-200 ${
            active ? 'text-ledger-300' : 'text-ink-400 group-hover:text-ledger-300'
          }`}
        />
        {expanded && <span className="truncate">{item.name}</span>}
        {expanded && active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold-400 animate-pop" />}
      </Link>
    </li>
  );
}
