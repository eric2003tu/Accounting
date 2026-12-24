import type { ProductDto } from '../types';
import { demoError, latency, nowIso, table } from '../demo/db';

function stockStatus(quantity: number, reorderLevel: number) {
  if (quantity <= 0) return 'Out of Stock';
  if (quantity <= reorderLevel) return 'Low Stock';
  return 'In Stock';
}

export const productsClient = {
  getAll: async (businessId?: string): Promise<ProductDto[]> => {
    await latency();
    return table('products').byBusiness(businessId);
  },
  getById: async (id: string): Promise<ProductDto> => {
    await latency();
    return table('products').get(id, 'Product');
  },
  create: async (payload: Record<string, any>): Promise<ProductDto> => {
    await latency(400);
    if (!payload.name) throw demoError('Product name is required.');
    const qty = Number(payload.stock_quantity ?? payload.stockQuantity ?? 0);
    const reorder = Number(payload.reorder_level ?? 0);
    return table('products').insert({
      ...payload,
      name: String(payload.name),
      business_id: payload.business_id,
      stock_quantity: qty,
      stockQuantity: qty,
      status: payload.status ?? stockStatus(qty, reorder),
      created_at: nowIso(),
    });
  },
  update: async (id: string, payload: Record<string, any>): Promise<ProductDto> => {
    await latency(300);
    return table('products').update(id, { ...payload, updated_at: nowIso() }, 'Product');
  },
  delete: async (id: string): Promise<void> => {
    await latency(300);
    table('products').remove(id);
  },
};

export default productsClient;
