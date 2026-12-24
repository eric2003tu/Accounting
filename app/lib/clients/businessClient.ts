import type { BusinessDto } from '../types';
import { getCurrentUser } from './appClient';
import { demoError, latency, nowIso, table, today } from '../demo/db';
import { ADMIN_PLATFORM_SEED } from '../demo/seed';

export type DashboardTrendPoint = { label: string; value: number };
export type DashboardStatCard = { title: string; value: number; change?: string | number; note?: string };
export type DashboardTransaction = { type: string; sign: '+' | '-'; amount: number; date: string; description: string };
export type DashboardExpenseBreakdownRow = { label: string; amount: number; percent?: number };
export type OwnerApplicationBusinessDto = { id: string | number; name?: string | null; legal_name?: string | null; legalName?: string | null; trade_name?: string | null; tradeName?: string | null; contact_email?: string | null; phone?: string | null; address?: string | null; city?: string | null; country?: string | null; industry?: string | null; status?: string | null; monthly_revenue?: number | string | null; monthly_expenses?: number | string | null; cash_balance?: number | string | null; net_profit?: number | string | null; created_at?: string | null; description?: string | null };
export type OwnerApplicationUserDto = { id: string | number; first_name?: string | null; last_name?: string | null; email?: string | null; created_at?: string | null };
export type OwnerApplicationDto = { id: string | number; business_id: string | number; user_id: string | number; status: string; created_at?: string | null; reviewed_at?: string | null; business?: OwnerApplicationBusinessDto | null; user?: OwnerApplicationUserDto | null };
export type OwnerApplicationListResponse = { count: number; status: string; data: OwnerApplicationDto[] };
export type OwnerApplicationPayload = { business_name: string; industry?: string; city?: string; country?: string; monthly_revenue?: number; monthly_expenses?: number; description?: string };
export type CreateBusinessPayload = { name: string; contact_email?: string; phone?: string; address?: string; fiscal_year_start?: string; starting_money?: number; loans?: Array<Record<string, unknown>>; loans_offered?: Array<Record<string, unknown>>; [key: string]: unknown };
export type PortfolioDashboardDto = { stat_cards: DashboardStatCard[]; total_income: number; total_income_month?: number; total_income_change_pct?: number; total_expenses: number; total_expenses_month?: number; total_expenses_change_pct?: number; account_balance: number; pending_invoices: number; recent_transactions: DashboardTransaction[]; gross_income: number; net_profit: number; revenue_trend: DashboardTrendPoint[]; cashflow_trend: DashboardTrendPoint[]; expense_breakdown: DashboardExpenseBreakdownRow[] };

type Financials = {
  monthlyRevenue: number;
  monthlyExpenses: number;
  cashBalance: number;
  revenueTrend: DashboardTrendPoint[];
  expenseBreakdown: DashboardTrendPoint[];
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
/** Expenses ramp with the same seasonality as revenue in the seed. */
const RAMP = [0.7, 0.8, 0.85, 0.9, 0.95, 1];

const num = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};
const round2 = (n: number) => Math.round(n * 100) / 100;
const pctChange = (current: number, previous: number) => (previous ? round2(((current - previous) / previous) * 100) : 0);

function businessIdsFor(userId: string | number | undefined, role: 'OWNER' | 'MANAGER') {
  if (userId === undefined) return [];
  return table('businessUsers')
    .where((link) => String(link.user_id) === String(userId) && String(link.role).toUpperCase() === role)
    .map((link) => String(link.business_id));
}

function financialsOf(business: BusinessDto): Financials {
  const f = (business.financials ?? {}) as Partial<Financials>;
  return {
    monthlyRevenue: num(f.monthlyRevenue),
    monthlyExpenses: num(f.monthlyExpenses),
    cashBalance: num(f.cashBalance),
    revenueTrend: Array.isArray(f.revenueTrend) ? f.revenueTrend : MONTHS.map((label) => ({ label, value: 0 })),
    expenseBreakdown: Array.isArray(f.expenseBreakdown) ? f.expenseBreakdown : [],
  };
}

function nameOf(business: BusinessDto | undefined) {
  return business?.name || business?.business_name || 'Business';
}

/** Builds a portfolio dashboard from the businesses, sales and purchases in the demo database. */
function buildPortfolioDashboard(businessIds: string[], scopeNote: string): PortfolioDashboardDto {
  const businesses = table('businesses').where((b) => businessIds.includes(String(b.id)));
  const byId = new Map(businesses.map((b) => [String(b.id), b]));
  const fin = businesses.map(financialsOf);

  const revenue_trend = MONTHS.map((label, i) => ({
    label,
    value: fin.reduce((sum, f) => sum + num(f.revenueTrend[i]?.value), 0),
  }));
  const expenseTrend = MONTHS.map((_, i) => Math.round(fin.reduce((sum, f) => sum + f.monthlyExpenses, 0) * RAMP[i]));
  const cashflow_trend = revenue_trend.map((point, i) => ({ label: point.label, value: point.value - expenseTrend[i] }));

  const sales = table('sales').where((s) => businessIds.includes(String(s.business_id)));
  const purchases = table('purchases').where((p) => businessIds.includes(String(p.business_id)));

  // Recorded sales and purchases are added on top of the opening figures, so new entries move the dashboard.
  const recordedSales = sales.reduce((sum, s) => sum + num(s.total), 0);
  const recordedPurchases = purchases.reduce((sum, p) => sum + num(p.total), 0);
  const total_income = revenue_trend.reduce((sum, p) => sum + p.value, 0) + recordedSales;
  const total_expenses = expenseTrend.reduce((sum, v) => sum + v, 0) + recordedPurchases;
  const net_profit = total_income - total_expenses;

  const breakdown = new Map<string, number>();
  fin.forEach((f) =>
    f.expenseBreakdown.forEach((row) => breakdown.set(row.label, (breakdown.get(row.label) ?? 0) + num(row.value) * RAMP.reduce((a, b) => a + b, 0))),
  );
  const breakdownTotal = [...breakdown.values()].reduce((a, b) => a + b, 0);
  const expense_breakdown = [...breakdown.entries()].map(([label, amount]) => ({
    label,
    amount: Math.round(amount),
    percent: breakdownTotal ? round2((amount / breakdownTotal) * 100) : 0,
  }));

  const pending_invoices = round2(sales.reduce((sum, s) => sum + Math.max(0, num(s.total) - num(s.paid)), 0));
  const cogs = expense_breakdown.find((row) => row.label === 'COGS')?.amount ?? 0;
  const account_balance =
    fin.reduce((sum, f) => sum + f.cashBalance, 0) +
    sales.reduce((sum, s) => sum + num(s.paid), 0) -
    purchases.reduce((sum, p) => sum + num(p.paid), 0);

  const recent_transactions: DashboardTransaction[] = [
    ...sales.map((s) => ({
      type: 'Sale',
      sign: '+' as const,
      amount: num(s.total),
      date: String(s.sale_date || s.created_at || '').slice(0, 10),
      description: `${s.reference ?? `Sale #${s.id}`} · ${s.customer?.name ?? nameOf(byId.get(String(s.business_id)))}`,
    })),
    ...purchases.map((p) => ({
      type: 'Purchase',
      sign: '-' as const,
      amount: num(p.total),
      date: String(p.purchase_date || p.created_at || '').slice(0, 10),
      description: `${p.reference ?? `Purchase #${p.id}`} · ${p.supplier?.name ?? nameOf(byId.get(String(p.business_id)))}`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  const lastRevenue = revenue_trend[5].value;
  const prevRevenue = revenue_trend[4].value;
  const total_income_change_pct = pctChange(lastRevenue, prevRevenue);
  const total_expenses_change_pct = pctChange(expenseTrend[5], expenseTrend[4]);

  return {
    stat_cards: [
      { title: 'Total Income', value: total_income, change: total_income_change_pct, note: scopeNote },
      { title: 'Total Expenses', value: total_expenses, change: total_expenses_change_pct, note: scopeNote },
      { title: 'Account Balance', value: account_balance, note: 'Cash across all accounts' },
      { title: 'Pending Invoices', value: pending_invoices, note: 'Unpaid customer balances' },
    ],
    total_income,
    total_income_month: lastRevenue,
    total_income_change_pct,
    total_expenses,
    total_expenses_month: expenseTrend[5],
    total_expenses_change_pct,
    account_balance,
    pending_invoices,
    recent_transactions,
    gross_income: total_income - cogs,
    net_profit,
    revenue_trend,
    cashflow_trend,
    expense_breakdown,
  };
}

function withApplicant(app: OwnerApplicationDto): OwnerApplicationDto {
  if (app.user?.email) return app;
  const user = table('users').find(app.user_id);
  return user
    ? { ...app, user: { id: user.id, first_name: user.first_name, last_name: user.last_name, email: user.email, created_at: user.created_at } }
    : app;
}

export const businessClient = {
  getAll: async (params = ''): Promise<BusinessDto[]> => {
    void params;
    await latency();
    return table('businesses').all();
  },
  getOwned: async (): Promise<BusinessDto[]> => {
    await latency();
    const ids = businessIdsFor(getCurrentUser()?.id, 'OWNER');
    return table('businesses').where((b) => ids.includes(String(b.id)));
  },
  getManaged: async (): Promise<BusinessDto[]> => {
    await latency();
    const ids = businessIdsFor(getCurrentUser()?.id, 'MANAGER');
    return table('businesses').where((b) => ids.includes(String(b.id)));
  },
  getOwnedDashboard: async (): Promise<PortfolioDashboardDto> => {
    await latency(350);
    return buildPortfolioDashboard(businessIdsFor(getCurrentUser()?.id, 'OWNER'), 'All businesses you own');
  },
  getManagedDashboard: async (): Promise<PortfolioDashboardDto> => {
    await latency(350);
    return buildPortfolioDashboard(businessIdsFor(getCurrentUser()?.id, 'MANAGER'), 'Businesses you manage');
  },
  getAdminDashboard: async (): Promise<PortfolioDashboardDto> => {
    await latency(350);
    const users = table('users').all();
    const businesses = table('businesses').all();
    const pending = table('ownerApplications').where((a) => a.status === 'pending').length;
    const trend = ADMIN_PLATFORM_SEED.revenue_trend;
    const revenue = trend[trend.length - 1].value;
    return {
      stat_cards: [
        { title: 'Total Users', value: users.length, note: `${users.filter((u) => u.is_active !== false).length} active accounts` },
        { title: 'Total Businesses', value: businesses.length, note: 'Registered on the platform' },
        { title: 'Platform Revenue', value: revenue, change: pctChange(revenue, trend[trend.length - 2].value), note: 'Subscription revenue this month' },
        { title: 'Pending Applications', value: pending, note: 'Owner requests awaiting review' },
        { title: 'System Uptime', value: ADMIN_PLATFORM_SEED.uptime, change: 0.02, note: 'Last 30 days' },
      ],
      total_income: revenue,
      total_income_month: revenue,
      total_income_change_pct: pctChange(revenue, trend[trend.length - 2].value),
      total_expenses: ADMIN_PLATFORM_SEED.monthly_costs,
      total_expenses_month: ADMIN_PLATFORM_SEED.monthly_costs,
      total_expenses_change_pct: 2.1,
      account_balance: 150000,
      pending_invoices: pending,
      recent_transactions: [
        { type: 'Subscription', sign: '+', amount: revenue, date: '2026-06-30', description: 'Monthly subscription fees' },
        { type: 'Infrastructure', sign: '-', amount: 4500, date: '2026-06-28', description: 'Cloud hosting costs' },
        { type: 'Payroll', sign: '-', amount: 5000, date: '2026-06-25', description: 'Platform team salaries' },
        { type: 'Subscription', sign: '+', amount: trend[trend.length - 2].value, date: '2026-05-30', description: 'Monthly subscription fees' },
        { type: 'Marketing', sign: '-', amount: 1500, date: '2026-05-18', description: 'Partner campaign' },
      ],
      gross_income: revenue,
      net_profit: revenue - ADMIN_PLATFORM_SEED.monthly_costs,
      revenue_trend: trend,
      cashflow_trend: ADMIN_PLATFORM_SEED.cashflow_trend,
      expense_breakdown: ADMIN_PLATFORM_SEED.expense_breakdown,
    };
  },

  getOwnerApplications: async (skip = 0, take = 50): Promise<OwnerApplicationListResponse> => {
    await latency();
    const all = table('ownerApplications')
      .all()
      .map(withApplicant)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    return { count: all.length, status: 'success', data: all.slice(skip, skip + take) };
  },
  /** Applications submitted by the signed-in user, newest first. */
  getMyOwnerApplications: async (): Promise<OwnerApplicationDto[]> => {
    await latency();
    const userId = getCurrentUser()?.id;
    return table('ownerApplications')
      .where((a) => String(a.user_id) === String(userId))
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  },
  approveOwnerApplication: async (applicationId: string | number): Promise<{ success: boolean }> => {
    await latency(400);
    const app = table('ownerApplications').get(applicationId, 'Application');
    table('ownerApplications').update(applicationId, { status: 'approved', reviewed_at: nowIso() });
    // Approval promotes the applicant and gives them the business they applied with.
    table('users').update(app.user_id, { system_role: 'OWNER' }, 'Applicant');
    let businessId = app.business_id;
    if (!table('businesses').find(businessId)) {
      const created = table('businesses').insert({
        name: app.business?.name || 'New business',
        business_name: app.business?.name || 'New business',
        industry: app.business?.industry ?? null,
        city: app.business?.city ?? null,
        country: app.business?.country ?? 'Rwanda',
        currency: 'USD',
        status: 'active',
        subscription: 'basic',
        owner_id: app.user_id,
        created_at: nowIso(),
        financials: null,
      });
      businessId = created.id;
      table('ownerApplications').update(applicationId, { business_id: businessId });
    }
    table('businessUsers').insert({ business_id: businessId, user_id: app.user_id, role: 'OWNER' });
    return { success: true };
  },
  rejectOwnerApplication: async (applicationId: string | number): Promise<{ success: boolean }> => {
    await latency(400);
    table('ownerApplications').update(applicationId, { status: 'rejected', reviewed_at: nowIso() }, 'Application');
    return { success: true };
  },
  /** Submits an owner application for the signed-in user. */
  applyOwner: async (payload: OwnerApplicationPayload): Promise<OwnerApplicationDto> => {
    await latency(600);
    const user = getCurrentUser();
    if (!user) throw demoError('You must be signed in to apply.', 401);
    const open = table('ownerApplications').where((a) => String(a.user_id) === String(user.id) && a.status === 'pending');
    if (open.length) throw demoError('You already have an application waiting for review.', 409);
    const draftId = `new-${Date.now()}`;
    return table('ownerApplications').insert({
      business_id: draftId,
      user_id: user.id,
      status: 'pending',
      created_at: nowIso(),
      business: {
        id: draftId,
        name: payload.business_name,
        industry: payload.industry ?? null,
        city: payload.city ?? null,
        country: payload.country ?? 'Rwanda',
        monthly_revenue: payload.monthly_revenue ?? null,
        monthly_expenses: payload.monthly_expenses ?? null,
        net_profit:
          payload.monthly_revenue !== undefined && payload.monthly_expenses !== undefined
            ? payload.monthly_revenue - payload.monthly_expenses
            : null,
        description: payload.description ?? null,
      },
      user: { id: user.id, first_name: user.first_name, last_name: user.last_name, email: user.email },
    });
  },
  approveOwner: async (businessId: string | number, userId: string | number): Promise<unknown> => {
    await latency();
    return table('businessUsers').insert({ business_id: businessId, user_id: userId, role: 'OWNER' });
  },
  getById: async (id: string): Promise<BusinessDto> => {
    await latency();
    return table('businesses').get(id, 'Business');
  },
  create: async (payload: CreateBusinessPayload): Promise<BusinessDto> => {
    await latency(500);
    if (!payload.name?.trim()) throw demoError('Business name is required.');
    const user = getCurrentUser();
    const opening = num(payload.starting_money);
    const business = table('businesses').insert({
      ...payload,
      name: payload.name.trim(),
      business_name: payload.name.trim(),
      owner_id: user?.id ?? null,
      ownerId: user?.id ?? null,
      currency: 'USD',
      status: 'active',
      subscription: 'basic',
      created_at: nowIso(),
      financials: {
        monthlyRevenue: 0,
        monthlyExpenses: 0,
        cashBalance: opening,
        overdueInvoices: 0,
        netProfit: 0,
        equity: opening,
        revenueTrend: MONTHS.map((label) => ({ label, value: 0 })),
        expenseBreakdown: [],
      },
    });
    if (user) table('businessUsers').insert({ business_id: business.id, user_id: user.id, role: 'OWNER' });
    table('fiscalYears').insert({
      business_id: business.id,
      start_date: payload.fiscal_year_start || `${today().slice(0, 4)}-01-01`,
      end_date: `${today().slice(0, 4)}-12-31`,
      is_open: true,
    });
    return business;
  },
  delete: async (id: string): Promise<void> => {
    await latency(400);
    table('businesses').remove(id);
    table('businessUsers').where((link) => String(link.business_id) === String(id)).forEach((link) => table('businessUsers').remove(link.id));
  },
};

export default businessClient;
