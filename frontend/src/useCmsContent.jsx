import { useEffect, useState } from 'react';

const apiBase = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function useCmsContent(section) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });

    fetch(`${apiBase}/api/v1/content/${section}`, {
      signal: controller.signal,
      cache: 'no-store',
      credentials: 'omit',
      headers: { Accept: 'application/json' }
    })
      .then(async response => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload?.error?.message || `Could not load ${section}.`);
        return payload.data;
      })
      .then(data => setState({ data, loading: false, error: null }))
      .catch(error => {
        if (error.name !== 'AbortError') setState({ data: null, loading: false, error: error.message });
      });

    return () => controller.abort();
  }, [section]);

  return state;
}

export function ContentMessage({ loading, error, label }) {
  if (loading) return <div className="cms-feedback" role="status">Loading {label}…</div>;
  if (error) return <div className="cms-feedback is-error" role="alert">{label} couldn’t load. {error}</div>;
  return <div className="cms-feedback" role="status">No published {label} yet.</div>;
}

export function safeCmsLink(value, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) return trimmed;
  return fallback;
}

export function safeExternalLink(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value.trim())) return '';
  return value.trim();
}
