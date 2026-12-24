import type { PurchaseDto } from '../types';
import { latency, nowIso, table, today } from '../demo/db';

export const purchasesClient = {
  getAll: async (businessId?: string): Promise<PurchaseDto[]> => {
    await latency();
    return table('purchases').byBusiness(businessId);
  },
  getById: async (id: string): Promise<PurchaseDto> => {
    await latency();
    return table('purchases').get(id, 'Purchase');
  },
  create: async (payload: Record<string, any>): Promise<PurchaseDto> => {
    await latency(450);
    const total = Number(payload.total ?? 0);
    const paid = Number(payload.paid ?? 0);
    const count = table('purchases').all().length;
    return table('purchases').insert({
      ...payload,
      business_id: payload.business_id,
      reference: payload.reference || `PO-${String(count + 1).padStart(3, '0')}`,
      purchase_date: payload.purchase_date || today(),
      total,
      paid,
      status: payload.status || (paid >= total && total > 0 ? 'received' : paid > 0 ? 'partial' : 'pending'),
      created_at: nowIso(),
    });
  },
  update: async (id: string, payload: Record<string, any>): Promise<PurchaseDto> => {
    await latency(300);
    return table('purchases').update(id, { ...payload, updated_at: nowIso() }, 'Purchase');
  },
  delete: async (id: string): Promise<void> => {
    await latency(300);
    table('purchases').remove(id);
  },
};

export default purchasesClient;
