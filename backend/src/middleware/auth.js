import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { env } from '../config.js';

export function isLocalDevOrigin(origin) {
  if (env.NODE_ENV === 'production' || !origin) return false;
  try {
    const url = new URL(origin);
    return url.protocol === 'http:'
      && ['localhost', '127.0.0.1'].includes(url.hostname)
      && Number(url.port) >= 5174
      && Number(url.port) <= 5199;
  } catch {
    return false;
  }
}

export async function requireAuth(req, res, next) {
  const token = req.cookies?.opusbyte_admin;
  if (!token || !env.JWT_SECRET) return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Please sign in.' } });
  try {
    const claims = jwt.verify(token, env.JWT_SECRET, { issuer: 'opusbyte-cms', audience: 'opusbyte-admin' });
    const admin = await Admin.findById(claims.sub);
    if (!admin?.active || admin.tokenVersion !== claims.ver) throw new Error('Session revoked');
    req.admin = { sub: admin.id, email: admin.email };
    next();
  } catch {
    res.clearCookie('opusbyte_admin', cookieOptions());
    res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Your session has expired.' } });
  }
}

export function requireAdminOrigin(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  const origin = req.get('origin');
  const allowed = [env.ADMIN_URL, 'http://localhost:5174'];
  if (origin && (allowed.includes(origin) || isLocalDevOrigin(origin))) return next();
  return res.status(403).json({ error: { code: 'ORIGIN_REJECTED', message: 'This request origin is not allowed.' } });
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {})
  };
}
