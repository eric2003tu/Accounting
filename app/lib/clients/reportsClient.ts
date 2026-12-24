import type { ReportDto } from '../types';
import { latency, nowIso, table } from '../demo/db';

export const reportsClient = {
  getAll: async (businessId?: string): Promise<ReportDto[]> => {
    await latency();
    return table('reports').byBusiness(businessId);
  },
  getById: async (id: string): Promise<ReportDto> => {
    await latency();
    return table('reports').get(id, 'Report');
  },
  create: async (payload: Record<string, any>): Promise<ReportDto> => {
    await latency(500);
    return table('reports').insert({ ...payload, name: String(payload.name || 'Report'), created_at: nowIso() });
  },
  generateDaily: async (payload: Record<string, any>): Promise<{ success: boolean; message: string }> => {
    void payload;
    await latency(700);
    return { success: true, message: 'Daily report generated' };
  },
};

export default reportsClient;
