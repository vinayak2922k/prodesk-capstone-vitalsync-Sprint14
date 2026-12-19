export const TOKEN_KEY = 'vitalsync_token';
export const USER_KEY = 'vitalsync_user';

export function parseJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') {
    return true;
  }
  return Date.now() >= payload.exp * 1000;
}

export function getDashboardPath(role) {
  if (role === 'DOCTOR') return '/doctor/dashboard';
  if (role === 'PATIENT') return '/patient/dashboard';
  return '/login';
}

export function evaluatePasswordStrength(password) {
  if (!password) return { level: 0, label: 'Minimum 8 characters' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12 || (/[A-Z]/.test(password) && /[a-z]/.test(password))) score += 1;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { level: 1, label: 'Weak — add numbers or symbols' };
  if (score === 2) return { level: 2, label: 'Fair — almost there' };
  return { level: 3, label: 'Strong password' };
}
