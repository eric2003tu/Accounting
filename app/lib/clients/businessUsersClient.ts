import type { BusinessUserDto } from '../types';
import { latency, table } from '../demo/db';

export type BusinessUserAssignmentPayload = {
  business_id: string;
  user_id: string;
  role: BusinessUserDto['role'];
};

export type BusinessUsersListParams = {
  take?: number;
  skip?: number;
};

export const businessUsersClient = {
  getAll: async (params: BusinessUsersListParams | string = ''): Promise<BusinessUserDto[]> => {
    await latency();
    const all = table('businessUsers').all();
    if (typeof params === 'string') return all;
    const skip = params.skip ?? 0;
    return all.slice(skip, params.take !== undefined ? skip + params.take : undefined);
  },
  /** Adds or updates a user's role on a business (same as the old upsert endpoint). */
  assign: async (payload: BusinessUserAssignmentPayload): Promise<BusinessUserDto> => {
    await latency(400);
    const existing = table('businessUsers').where(
      (link) => String(link.business_id) === String(payload.business_id) && String(link.user_id) === String(payload.user_id),
    )[0];
    if (existing) return table('businessUsers').update(existing.id, { role: payload.role });
    return table('businessUsers').insert({ ...payload });
  },
};

export default businessUsersClient;
