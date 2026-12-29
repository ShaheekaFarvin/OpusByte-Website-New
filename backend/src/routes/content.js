import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { v2 as cloudinary } from 'cloudinary';
import Content from '../models/Content.js';
import { requireAuth } from '../middleware/auth.js';
import { parseContent } from '../lib/contentValidation.js';
import { env } from '../config.js';

const router = Router();
const allowedTypes = ['hero', 'services', 'projects', 'team', 'testimonials'];
const paramsSchema = z.object({ type: z.enum(allowedTypes) });
const writeSchema = z.object({ data: z.record(z.unknown()), status: z.enum(['draft', 'published']).default('draft'), order: z.coerce.number().int().min(0).max(100000).default(0) });
const safeId = id => mongoose.isValidObjectId(id);

function imageIds(data) {
  const ids = [];
  if (data?.image?.publicId) ids.push(data.image.publicId);
  for (const image of data?.gallery || []) if (image?.publicId) ids.push(image.publicId);
  return [...new Set(ids)];
}

async function removeCloudinaryAssets(ids) {
  if (!ids.length || !env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) return;
  cloudinary.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME, api_key: env.CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET });
  const results = await Promise.allSettled(ids.map(publicId => cloudinary.uploader.destroy(publicId, { invalidate: true, resource_type: 'image' })));
  results.forEach((result, index) => { if (result.status === 'rejected') console.error(`Cloudinary cleanup failed for ${ids[index]}:`, result.reason?.message); });
}

function badRequest(res, message, issues) {
  return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message, ...(issues ? { issues } : {}) } });
}

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/:type', async (req, res, next) => {
  try {
    const params = paramsSchema.safeParse(req.params);
    if (!params.success) return badRequest(res, 'Unknown content section.');
    const querySchema = z.object({ q: z.string().trim().max(100).optional(), status: z.enum(['draft', 'published']).optional(), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(100) });
    const query = querySchema.safeParse(req.query);
    if (!query.success) return badRequest(res, 'Invalid content query.');
    const filter = { type: params.data.type };
    if (!req.admin) filter.status = 'published';
    else if (query.data.status) filter.status = query.data.status;
    if (query.data.q) filter.$or = [
      { 'data.title': { $regex: escapeRegex(query.data.q), $options: 'i' } },
      { 'data.name': { $regex: escapeRegex(query.data.q), $options: 'i' } },
      { 'data.clientName': { $regex: escapeRegex(query.data.q), $options: 'i' } }
    ];
    const [items, total] = await Promise.all([
      Content.find(filter).sort({ order: 1, createdAt: 1 }).skip((query.data.page - 1) * query.data.limit).limit(query.data.limit).lean(),
      Content.countDocuments(filter)
    ]);
    res.set('Cache-Control', req.admin ? 'no-store' : 'public, max-age=30, s-maxage=60, stale-while-revalidate=300');
    res.json({ data: items, meta: { page: query.data.page, limit: query.data.limit, total } });
  } catch (error) { next(error); }
});

router.post('/:type', requireAuth, async (req, res, next) => {
  try {
    const params = paramsSchema.safeParse(req.params);
    const body = writeSchema.safeParse(req.body);
    if (!params.success) return badRequest(res, 'Unknown content section.');
    if (!body.success) return badRequest(res, 'Content payload is invalid.', body.error.issues);
    const parsed = parseContent(params.data.type, body.data.data);
    if (!parsed.success) return badRequest(res, 'Please fix the highlighted content fields.', parsed.error.issues);
    const singletonKey = params.data.type === 'hero' ? 'main' : null;
    if (singletonKey && await Content.exists({ type: 'hero', singletonKey })) return res.status(409).json({ error: { code: 'HERO_EXISTS', message: 'The hero entry already exists. Update it instead.' } });
    try {
      const item = await Content.create({ type: params.data.type, data: parsed.data, status: body.data.status, order: body.data.order, singletonKey, createdBy: req.admin.sub, updatedBy: req.admin.sub });
      res.status(201).json({ data: item });
    } catch (createError) {
      if (createError?.code === 11000 && singletonKey) return res.status(409).json({ error: { code: 'HERO_EXISTS', message: 'The hero entry already exists. Update it instead.' } });
      throw createError;
    }
  } catch (error) { next(error); }
});

router.put('/:type/:id', requireAuth, async (req, res, next) => {
  try {
    const params = paramsSchema.safeParse(req.params);
    const body = writeSchema.safeParse(req.body);
    if (!params.success) return badRequest(res, 'Unknown content section.');
    if (!safeId(req.params.id)) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Content was not found.' } });
    if (!body.success) return badRequest(res, 'Content payload is invalid.', body.error.issues);
    const parsed = parseContent(params.data.type, body.data.data);
    if (!parsed.success) return badRequest(res, 'Please fix the highlighted content fields.', parsed.error.issues);
    const current = await Content.findOne({ _id: req.params.id, type: params.data.type });
    if (!current) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Content was not found.' } });
    const oldIds = imageIds(current.data);
    const item = await Content.findOneAndUpdate({ _id: req.params.id, type: params.data.type }, {
      data: parsed.data, status: body.data.status, order: body.data.order, updatedBy: req.admin.sub
    }, { new: true, runValidators: true });
    const keptIds = new Set(imageIds(item.data));
    await removeCloudinaryAssets(oldIds.filter(publicId => !keptIds.has(publicId)));
    res.json({ data: item });
  } catch (error) { next(error); }
});

router.delete('/:type/:id', requireAuth, async (req, res, next) => {
  try {
    if (!allowedTypes.includes(req.params.type) || !safeId(req.params.id)) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Content was not found.' } });
    const item = await Content.findOneAndDelete({ _id: req.params.id, type: req.params.type });
    if (!item) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Content was not found.' } });
    await removeCloudinaryAssets(imageIds(item.data));
    res.json({ data: { deleted: true } });
  } catch (error) { next(error); }
});

router.patch('/:type/reorder', requireAuth, async (req, res, next) => {
  try {
    const params = paramsSchema.safeParse(req.params);
    const body = z.object({ ids: z.array(z.string().refine(safeId)).max(100) }).safeParse(req.body);
    if (!params.success || !body.success) return badRequest(res, 'Invalid ordering request.');
    await Content.bulkWrite(body.data.ids.map((id, order) => ({ updateOne: { filter: { _id: id, type: params.data.type }, update: { $set: { order, updatedBy: req.admin.sub } } } })));
    res.json({ data: { reordered: body.data.ids.length } });
  } catch (error) { next(error); }
});

export default router;