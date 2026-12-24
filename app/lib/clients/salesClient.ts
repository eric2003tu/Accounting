import type { SaleDto } from '../types';
import { latency, nowIso, table, today } from '../demo/db';

function nextReference(prefix: string, count: number) {
  return `${prefix}-${String(count + 1).padStart(3, '0')}`;
}

export const salesClient = {
  getAll: async (businessId?: string): Promise<SaleDto[]> => {
    await latency();
    return table('sales').byBusiness(businessId);
  },
  getById: async (id: string): Promise<SaleDto> => {
    await latency();
    return table('sales').get(id, 'Sale');
  },
  create: async (payload: Record<string, any>): Promise<SaleDto> => {
    await latency(450);
    const total = Number(payload.total ?? 0);
    const paid = Number(payload.paid ?? 0);
    return table('sales').insert({
      ...payload,
      business_id: payload.business_id,
      reference: payload.reference || nextReference('SALE', table('sales').all().length),
      sale_date: payload.sale_date || today(),
      total,
      paid,
      status: payload.status || (paid >= total && total > 0 ? 'paid' : paid > 0 ? 'partial' : 'pending'),
      created_at: nowIso(),
    });
  },
  update: async (id: string, payload: Record<string, any>): Promise<SaleDto> => {
    await latency(300);
    return table('sales').update(id, { ...payload, updated_at: nowIso() }, 'Sale');
  },
  delete: async (id: string): Promise<void> => {
    await latency(300);
    table('sales').remove(id);
  },
};

export default salesClient;
