import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import { env } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import Content from '../models/Content.js';

const router = Router();
const sections = ['hero', 'services', 'projects', 'team', 'testimonials'];

router.post('/cleanup', requireAuth, async (req, res, next) => {
  try {
    const idPattern = /^opusbyte\/(hero|services|projects|team|testimonials)\/[a-f0-9-]{36}$/i;
    const parsed = z.object({ publicIds: z.array(z.string().regex(idPattern)).max(40) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid upload cleanup request.' } });
    const publicIds = [...new Set(parsed.data.publicIds)];
    if (!publicIds.length) return res.json({ data: { deleted: 0 } });
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ error: { code: 'UPLOAD_NOT_CONFIGURED', message: 'Image cleanup is not configured.' } });
    }
    const savedItems = await Content.find({ $or: [
      { 'data.image.publicId': { $in: publicIds } },
      { 'data.gallery.publicId': { $in: publicIds } }
    ] }).select('data.image.publicId data.gallery.publicId').lean();
    const savedIds = new Set(savedItems.flatMap(item => [item.data?.image?.publicId, ...(item.data?.gallery || []).map(image => image?.publicId)]).filter(Boolean));
    const removable = publicIds.filter(publicId => !savedIds.has(publicId));
    cloudinary.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME, api_key: env.CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET });
    const results = await Promise.allSettled(removable.map(publicId => cloudinary.uploader.destroy(publicId, { invalidate: true, resource_type: 'image' })));
    const deleted = results.filter(result => result.status === 'fulfilled' && result.value?.result === 'ok').length;
    res.json({ data: { deleted, preserved: publicIds.length - removable.length } });
  } catch (error) { next(error); }
});

router.post('/signature', requireAuth, (req, res) => {
  const parsed = z.object({ section: z.enum(sections) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Choose a valid image section.' } });
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return res.status(503).json({ error: { code: 'UPLOAD_NOT_CONFIGURED', message: 'Image uploads are not configured yet.' } });
  }
  cloudinary.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME, api_key: env.CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET });
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `opusbyte/${parsed.data.section}`;
  const publicId = randomUUID();
  // Sign only the upload fields the browser sends; any extra signed field
  // makes Cloudinary reject the request when that field is absent in the POST.
  const params = { timestamp, folder, public_id: publicId };
  res.json({ data: {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    folder,
    publicId,
    signature: cloudinary.utils.api_sign_request(params, env.CLOUDINARY_API_SECRET)
  } });
});

export default router;