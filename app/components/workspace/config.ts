import {
  ArrowLeftRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Boxes,
  Building2,
  ClipboardList,
  CreditCard,
  FileSearch,
  HandCoins,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Plug,
  ReceiptText,
  Server,
  Settings,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  User,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { NotificationAudience } from '@/app/notifications/notificationsData';

export type WorkspaceRole = 'admin' | 'owner' | 'manager' | 'normal';

export type NavItem = {
  name: string;
  path: string;
  icon: LucideIcon;
  /** Only highlight on an exact match (used for each workspace's home). */
  exact?: boolean;
  /** Resolved at runtime, e.g. the business a manager runs. */
  dynamic?: 'managed-business';
};

export type NavSection = { label: string; items: NavItem[] };

export type WorkspaceConfig = {
  base: string;
  /** Short name under the logo. */
  caption: string;
  /** How the signed-in person is described in the header. */
  roleLabel: string;
  audience: NotificationAudience;
  sections: NavSection[];
  /** Titles for pages that are not in the sidebar. */
  extraTitles?: Record<string, string>;
};

function bookkeeping(base: string, businessItem: NavItem): NavSection[] {
  return [
    { label: 'Overview', items: [{ name: 'Dashboard', path: base, icon: LayoutDashboard, exact: true }] },
    {
      label: 'Books',
      items: [
        { name: 'Transactions', path: `${base}/transactions`, icon: ArrowLeftRight },
        { name: 'Income', path: `${base}/income`, icon: TrendingUp },
        { name: 'Expenses', path: `${base}/expenses`, icon: TrendingDown },
        { name: 'Loans', path: `${base}/loans`, icon: Landmark },
      ],
    },
    {
      label: 'Trade',
      items: [
        { name: 'Products', path: `${base}/products`, icon: Boxes },
        { name: 'Sales', path: `${base}/sales`, icon: HandCoins },
        { name: 'Purchases', path: `${base}/purchases`, icon: ShoppingCart },
      ],
    },
    {
      label: 'Statements',
      items: [businessItem, { name: 'Reports', path: `${base}/reports`, icon: BarChart3 }],
    },
  ];
}

const accountTitles = (base: string) => ({
  [`${base}/notifications`]: 'Notifications',
  [`${base}/profile`]: 'Profile',
  [`${base}/settings`]: 'Settings',
});

export const WORKSPACES: Record<WorkspaceRole, WorkspaceConfig> = {
  owner: {
    base: '/dashboard',
    caption: 'Owner workspace',
    roleLabel: 'Business owner',
    audience: 'dashboard',
    sections: bookkeeping('/dashboard', { name: 'Businesses', path: '/dashboard/businesses', icon: Building2 }),
    extraTitles: accountTitles('/dashboard'),
  },
  manager: {
    base: '/manager',
    caption: 'Manager console',
    roleLabel: 'Business manager',
    audience: 'dashboard',
    sections: bookkeeping('/manager', {
      name: 'Business profile',
      path: '/manager/businesses',
      icon: Building2,
      dynamic: 'managed-business',
    }),
    extraTitles: accountTitles('/manager'),
  },
  admin: {
    base: '/admin',
    caption: 'Control plane',
    roleLabel: 'System administrator',
    audience: 'admin',
    sections: [
      { label: 'Overview', items: [{ name: 'Overview', path: '/admin', icon: LayoutDashboard, exact: true }] },
      {
        label: 'People',
        items: [
          { name: 'Users', path: '/admin/users', icon: Users },
          { name: 'Owner applications', path: '/admin/owner-applications', icon: ClipboardList },
          { name: 'Roles', path: '/admin/roles', icon: UserCog },
          { name: 'Permissions', path: '/admin/permissions', icon: KeyRound },
        ],
      },
      {
        label: 'Platform',
        items: [
          { name: 'Businesses', path: '/admin/businesses', icon: Building2 },
          { name: 'Billing', path: '/admin/billing', icon: CreditCard },
          { name: 'Integrations', path: '/admin/integrations', icon: Plug },
          { name: 'Reports', path: '/admin/reports', icon: ReceiptText },
        ],
      },
      {
        label: 'Oversight',
        items: [
          { name: 'Audit logs', path: '/admin/audit-logs', icon: FileSearch },
          { name: 'System health', path: '/admin/system', icon: Server },
        ],
      },
    ],
    extraTitles: accountTitles('/admin'),
  },
  normal: {
    base: '/normal',
    caption: 'Personal space',
    roleLabel: 'Member',
    audience: 'normal',
    sections: [
      { label: 'Overview', items: [{ name: 'Dashboard', path: '/normal', icon: LayoutDashboard, exact: true }] },
      {
        label: 'Account',
        items: [
          { name: 'Notifications', path: '/normal/notifications', icon: Bell },
          { name: 'Become an owner', path: '/normal/apply-owner', icon: BadgeCheck },
          { name: 'Profile', path: '/normal/profile', icon: User },
          { name: 'Settings', path: '/normal/settings', icon: Settings },
        ],
      },
    ],
  },
};

export function isActivePath(pathname: string, item: Pick<NavItem, 'path' | 'exact'>) {
  if (item.exact) return pathname === item.path;
  return pathname === item.path || pathname.startsWith(`${item.path}/`);
}

/** The most specific nav item matching the current path, for the header title. */
export function titleFor(config: WorkspaceConfig, pathname: string) {
  if (config.extraTitles?.[pathname]) return config.extraTitles[pathname];
  const items = config.sections.flatMap((section) => section.items);
  const match = items
    .filter((item) => isActivePath(pathname, item))
    .sort((a, b) => b.path.length - a.path.length)[0];
  if (!match) return config.caption;
  if (pathname.endsWith('/add')) return `New ${singular(match.name.toLowerCase())}`;
  return match.name;
}

function singular(word: string) {
  if (word.endsWith('sses')) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}
