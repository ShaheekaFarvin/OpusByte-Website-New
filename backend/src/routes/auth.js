import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import Admin from '../models/Admin.js';
import { env } from '../config.js';
import { cookieOptions, requireAuth } from '../middleware/auth.js';

const router = Router();
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1).max(200) });
const passwordSchema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(12).max(200) });

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Enter a valid email and password.' } });
    const admin = await Admin.findOne({ email: parsed.data.email.toLowerCase(), active: true }).select('+passwordHash');
    if (!admin || !(await bcrypt.compare(parsed.data.password, admin.passwordHash))) {
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' } });
    }
    if (!env.JWT_SECRET) return res.status(503).json({ error: { code: 'AUTH_NOT_CONFIGURED', message: 'Authentication is not configured yet.' } });
    const token = jwt.sign({ sub: admin.id, email: admin.email, ver: admin.tokenVersion }, env.JWT_SECRET, {
      expiresIn: '8h', issuer: 'opusbyte-cms', audience: 'opusbyte-admin'
    });
    res.cookie('opusbyte_admin', token, { ...cookieOptions(), maxAge: 8 * 60 * 60 * 1000 });
    res.json({ data: { admin: { id: admin.id, email: admin.email } } });
  } catch (error) { next(error); }
});

router.post('/logout', (req, res) => {
  res.clearCookie('opusbyte_admin', cookieOptions());
  res.json({ data: { loggedOut: true } });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ data: { admin: { id: req.admin.sub, email: req.admin.email } } });
});

router.patch('/password', requireAuth, async (req, res, next) => {
  try {
    const parsed = passwordSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'New password must be at least 12 characters.' } });
    const admin = await Admin.findById(req.admin.sub).select('+passwordHash');
    if (!admin || !(await bcrypt.compare(parsed.data.currentPassword, admin.passwordHash))) {
      return res.status(400).json({ error: { code: 'PASSWORD_MISMATCH', message: 'Current password is incorrect.' } });
    }
    admin.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    admin.tokenVersion += 1;
    await admin.save();
    res.clearCookie('opusbyte_admin', cookieOptions());
    res.json({ data: { passwordChanged: true } });
  } catch (error) { next(error); }
});

export default router;
