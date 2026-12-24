import type { UserDto } from '../types';
import { demoError, latency, nowIso, table } from '../demo/db';

export const usersClient = {
  getAll: async (params = ''): Promise<UserDto[]> => {
    void params;
    await latency();
    return table('users').all();
  },
  getById: async (id: string): Promise<UserDto> => {
    await latency();
    return table('users').get(id, 'User');
  },
  create: async (payload: Record<string, any>): Promise<UserDto> => {
    await latency(400);
    const email = String(payload.email || '').trim().toLowerCase();
    if (!email) throw demoError('Email is required.');
    if (table('users').where((u) => u.email.toLowerCase() === email).length) {
      throw demoError('A user with this email already exists.', 409);
    }
    return table('users').insert({
      ...payload,
      email,
      system_role: String(payload.system_role || 'NORMAL').toUpperCase(),
      is_active: payload.is_active ?? true,
      created_at: nowIso(),
    });
  },
  update: async (id: string, payload: Record<string, any>): Promise<UserDto> => {
    await latency(300);
    return table('users').update(id, { ...payload, updated_at: nowIso() }, 'User');
  },
  delete: async (id: string): Promise<void> => {
    await latency(300);
    table('users').remove(id);
  },
};

export default usersClient;
