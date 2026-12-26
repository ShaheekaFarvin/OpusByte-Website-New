const API_BASE = import.meta.env.VITE_API_URL || '';

export async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}/api/v1${path}`, {
    credentials: 'include',
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.error?.message || `Request failed (${response.status})`);
  return payload;
}

export const sections = {
  hero: { label: 'Hero', singular: 'Hero settings', icon: '✦', fields: [
    ['eyebrow', 'Eyebrow', 'text'], ['heading', 'Heading', 'text', true], ['highlightedHeading', 'Highlighted phrase', 'text'],
    ['trailingHeading', 'Heading ending', 'text'], ['description', 'Description', 'textarea', true],
    ['ctaLabel', 'Button label', 'text', true], ['ctaLink', 'Button link', 'text', true], ['image', 'Hero image', 'image']
  ] },
  services: { label: 'Services', singular: 'Service', icon: '◈', fields: [
    ['title', 'Title', 'text', true], ['subtitle', 'Subtitle', 'text'], ['description', 'Description', 'textarea', true],
    ['artwork', 'Artwork key', 'text'], ['highlights', 'Features / highlights', 'list'], ['image', 'Image', 'image']
  ] },
  projects: { label: 'Projects', singular: 'Project', icon: '▦', fields: [
    ['title', 'Title', 'text', true], ['category', 'Category', 'text', true], ['description', 'Description', 'textarea', true],
    ['highlights', 'Highlights', 'list'], ['technologies', 'Technologies', 'list'], ['image', 'Thumbnail', 'image'],
    ['gallery', 'Gallery images', 'gallery'], ['projectUrl', 'Project URL', 'text']
  ] },
  team: { label: 'Team', singular: 'Team member', icon: '◎', fields: [
    ['name', 'Name', 'text', true], ['role', 'Role / designation', 'text', true], ['label', 'Label', 'text'],
    ['title', 'Profile title', 'text'], ['bio', 'Biography', 'textarea', true], ['skills', 'Skills', 'list'],
    ['image', 'Profile image', 'image'], ['socials', 'Social links', 'socials']
  ] },
  testimonials: { label: 'Testimonials', singular: 'Testimonial', icon: '❝', fields: [
    ['clientName', 'Client name', 'text', true], ['designation', 'Designation', 'text'], ['company', 'Company', 'text'],
    ['review', 'Review', 'textarea', true], ['rating', 'Rating (1–5)', 'number', true], ['image', 'Profile image', 'image']
  ] }
};

export function emptyData(type) {
  const data = {};
  sections[type].fields.forEach(([key, , kind]) => {
    if (kind === 'list') data[key] = [];
    else if (kind === 'gallery') data[key] = [];
    else if (kind === 'json' || kind === 'socials') data[key] = [];
    else if (kind === 'image') data[key] = null;
    else if (kind === 'number') data[key] = 5;
    else data[key] = '';
  });
  return data;
}
