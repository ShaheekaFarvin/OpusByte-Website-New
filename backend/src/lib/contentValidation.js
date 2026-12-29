import { z } from 'zod';

const text = z.string().trim().max(10000);
const requiredText = z.string().trim().min(1).max(10000);
const httpUrl = z.string().trim().url().refine(value => /^https?:\/\//i.test(value), 'Use an http or https link.');
const image = z.object({ url: httpUrl, publicId: z.string().trim().min(1) }).nullable().optional();
const list = z.array(z.string().trim().min(1).max(180)).max(40).default([]);
const url = httpUrl.or(z.literal('')).optional();

const dataSchemas = {
  hero: z.object({
    eyebrow: text.default(''), heading: requiredText, highlightedHeading: text.default(''), trailingHeading: text.default(''),
    description: requiredText, ctaLabel: requiredText, ctaLink: requiredText, image
  }).strict(),
  services: z.object({
    title: requiredText, subtitle: text.default(''), description: requiredText, artwork: text.default(''),
    image, highlights: list
  }).strict(),
  projects: z.object({
    title: requiredText, category: requiredText, description: requiredText, highlights: list,
    technologies: list, image, gallery: z.array(image).max(20).default([]), projectUrl: url
  }).strict(),
  team: z.object({
    name: requiredText, role: requiredText, label: text.default(''), title: text.default(''), bio: requiredText,
    skills: list, image, socials: z.array(z.object({ label: requiredText, url: httpUrl })).max(12).default([])
  }).strict(),
  testimonials: z.object({
    clientName: requiredText, designation: text.default(''), company: text.default(''), review: requiredText,
    rating: z.coerce.number().int().min(1).max(5).default(5), image
  }).strict()
};

export function parseContent(type, value) {
  const schema = dataSchemas[type];
  if (!schema) return { success: false, issues: [{ path: ['type'], message: 'Unknown content section.' }] };
  return schema.safeParse(value);
}