import type { AuthTokenDto, UserDto } from '../types';
import { applyLoginResponse, getCurrentUser, setCurrentUser } from './appClient';
import { demoError, getDemoPassword, latency, nowIso, setDemoPassword, table } from '../demo/db';
import { DEMO_OTP, DEMO_PASSWORD } from '../demo/seed';

/** Hash demo passwords so what people type is never stored as-is, even locally. */
async function digest(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(`accplan:${value}`);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `plain:${value}`;
}

function findUserByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  return table('users').where((u) => (u.email || '').toLowerCase() === normalized)[0];
}

function session(user: UserDto): AuthTokenDto & { user: UserDto & { id: string } } {
  return {
    access_token: `demo-${user.id}-${Date.now()}`,
    token_type: 'bearer',
    user: { ...user, id: String(user.id) },
  };
}

async function passwordMatches(email: string, password: string) {
  const stored = getDemoPassword(email);
  if (stored) return stored === (await digest(password));
  return password === DEMO_PASSWORD;
}

export const authClient = {
  login: async (payload: { email: string; password: string }): Promise<AuthTokenDto> => {
    await latency(450);
    const user = findUserByEmail(payload.email || '');
    if (!user || !(await passwordMatches(user.email, payload.password || ''))) {
      throw demoError('Invalid email or password', 401);
    }
    if (user.is_active === false) {
      throw demoError('This account is deactivated. Contact an administrator.', 403);
    }
    if ((user as UserDto & { email_verified?: boolean }).email_verified === false) {
      throw demoError('Verify your email first. We sent you a one-time code.', 403);
    }
    const result = session(user);
    applyLoginResponse(result);
    return result;
  },

  /** Creates a NORMAL account that must be verified with the emailed one-time code. */
  register: async (payload: { first_name: string; last_name: string; email: string; password: string }): Promise<{ email: string }> => {
    await latency(600);
    const email = payload.email.trim().toLowerCase();
    if (findUserByEmail(email)) throw demoError('An account with this email already exists. Try signing in.', 409);
    table('users').insert({
      email,
      first_name: payload.first_name.trim(),
      last_name: payload.last_name.trim(),
      system_role: 'NORMAL',
      is_active: true,
      email_verified: false,
      created_at: nowIso(),
    });
    setDemoPassword(email, await digest(payload.password));
    return { email };
  },

  /** Confirms the one-time code and signs the new user in. */
  verifyOtp: async (email: string, code: string): Promise<AuthTokenDto> => {
    await latency(700);
    const user = findUserByEmail(email);
    if (!user) throw demoError('We could not find a registration for this email.', 404);
    if (code !== DEMO_OTP) throw demoError(`That code is not valid. In this demo the code is ${DEMO_OTP}.`, 400);
    const verified = table('users').update(user.id, { email_verified: true });
    const result = session(verified);
    applyLoginResponse(result);
    return result;
  },

  resendOtp: async (email: string): Promise<void> => {
    await latency(400);
    if (!findUserByEmail(email)) throw demoError('We could not find a registration for this email.', 404);
  },

  /** Always resolves, so the screen never reveals whether an email is registered. */
  requestPasswordReset: async (email: string): Promise<void> => {
    await latency(700);
    void email;
  },

  /** Re-reads the signed-in user from the demo database (e.g. after a role change). */
  me: async (): Promise<UserDto> => {
    await latency(120);
    const current = getCurrentUser();
    if (!current) throw demoError('Not signed in', 401);
    const fresh = table('users').find(current.id);
    if (!fresh) throw demoError('Account no longer exists', 401);
    setCurrentUser({ ...fresh, id: String(fresh.id) });
    return fresh;
  },
};

export default authClient;
