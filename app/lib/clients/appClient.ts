/**
 * Session helpers for the demo app. The "session" is the signed-in user kept
 * in localStorage; there is no server and no real token.
 */

export type User = {
  id: string;
  first_name?: string | null;
  last_name?: string | null;
  email?: string;
  system_role?: string | null;
  phone?: string | null;
  created_at?: string | null;
  [k: string]: any;
};

type LoginResponse = {
  access_token: string;
  token_type?: string;
  user?: User | null;
};

export type Role = 'ADMIN' | 'OWNER' | 'MANAGER' | 'NORMAL';

const ACCESS_TOKEN_KEY = 'access_token';
const CURRENT_USER_KEY = 'current_user';
export const SESSION_EVENT = 'accplan:session-changed';

function notifySessionChange() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SESSION_EVENT));
}

export function setAuthToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(ACCESS_TOKEN_KEY, token);
  else localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setCurrentUser(user: User | null) {
  if (typeof window === 'undefined') return;
  try {
    if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(CURRENT_USER_KEY);
  } catch {
    // Storage unavailable: the user simply is not remembered.
  }
  notifySessionChange();
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = localStorage.getItem(CURRENT_USER_KEY);
    if (!v) return null;
    return JSON.parse(v) as User;
  } catch {
    return null;
  }
}

export function clearAuth() {
  setAuthToken(null);
  setCurrentUser(null);
}

export function applyLoginResponse(resp: LoginResponse) {
  if (!resp) return;
  if (resp.access_token) setAuthToken(resp.access_token);
  if (resp.user) setCurrentUser(resp.user);
}

export function normalizeRole(role?: string | null): Role | '' {
  const value = (role || '').toString().trim().toUpperCase();
  if (value === 'USER') return 'NORMAL';
  if (value === 'ADMIN' || value === 'OWNER' || value === 'MANAGER' || value === 'NORMAL') return value;
  return '';
}

export function getCurrentUserRole(): string {
  const user = getCurrentUser();
  if (!user) return '';
  return normalizeRole(user.system_role || user.systemRole || user.role);
}

export function hasRole(required: string | string[]): boolean {
  const role = getCurrentUserRole();
  if (!role) return false;
  const roles = (Array.isArray(required) ? required : [required]).map((r) => normalizeRole(r));
  return roles.includes(role as Role);
}

export function getHomeRouteForRole(role?: string | null): string {
  switch (normalizeRole(role)) {
    case 'ADMIN':
      return '/admin';
    case 'MANAGER':
      return '/manager';
    case 'OWNER':
      return '/dashboard';
    default:
      return '/normal';
  }
}

export function displayName(user: Pick<User, 'first_name' | 'last_name' | 'email'> | null | undefined, fallback = 'Account') {
  if (!user) return fallback;
  const full = `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim();
  return full || user.email || fallback;
}

export function initials(user: Pick<User, 'first_name' | 'last_name' | 'email'> | null | undefined) {
  if (!user) return '';
  const first = (user.first_name || '').trim();
  const last = (user.last_name || '').trim();
  if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
  return (first || user.email || '').slice(0, 2).toUpperCase();
}

const appClient = {
  setAuthToken,
  getAccessToken,
  setCurrentUser,
  getCurrentUser,
  clearAuth,
  applyLoginResponse,
  hasRole,
  getCurrentUserRole,
  getHomeRouteForRole,
};

export default appClient;
