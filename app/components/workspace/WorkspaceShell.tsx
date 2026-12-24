'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import useRequireAuth from '@/app/lib/auth/useRequireAuth';
import BrandLoadingScreen from '@/app/components/BrandLoadingScreen';
import Sidebar from './Sidebar';
import Header from './Header';
import { WORKSPACES, type WorkspaceRole } from './config';

type WorkspaceShellProps = {
  role: WorkspaceRole;
  children: React.ReactNode;
};

/** One layout for all four workspaces (admin, owner, manager, normal), driven by ./config.ts. */
export default function WorkspaceShell({ role, children }: WorkspaceShellProps) {
  const config = WORKSPACES[role];
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const ready = useRequireAuth(undefined, { allowedHomeRoute: config.base });

  if (!ready) {
    return <BrandLoadingScreen title="Opening your books" />;
  }

  return (
    <div data-dashboard-shell className="flex h-dvh overflow-hidden bg-paper text-ink-900">
      <Sidebar config={config} isOpen={sidebarOpen} mobileOpen={mobileOpen} onCloseAction={() => setMobileOpen(false)} />

      <div data-dashboard-main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          config={config}
          sidebarOpen={sidebarOpen}
          onToggleSidebarAction={() => setSidebarOpen((open) => !open)}
          onOpenMobileSidebarAction={() => setMobileOpen(true)}
        />

        <main data-dashboard-scroll className="relative min-h-0 flex-1 overflow-y-auto">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-ledger-100/50 to-transparent" />
          <div key={pathname} data-page-enter className="relative mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
