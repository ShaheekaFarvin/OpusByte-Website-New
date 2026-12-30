import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Activity, ArrowDownUp, Check, ChevronDown, CircleHelp, CloudUpload, Download, ExternalLink, FilePlus2, LayoutDashboard, LogOut, Menu, Pencil, Plus, Search, Settings, ShieldCheck, Trash2, X } from 'lucide-react';
import { api, emptyData, sections } from './api.js';

const routeFromHash = () => window.location.hash.replace(/^#\/?/, '') || 'overview';
const displayName = item => item.data?.title || item.data?.name || item.data?.clientName || 'Hero settings';
const freshHero = () => ({
  eyebrow: 'Your Technology Partner for Growth', heading: 'Transform Ideas Into', highlightedHeading: 'Impactful',
  trailingHeading: 'Digital Products', description: 'We combine software engineering excellence, cloud technologies, and artificial intelligence to deliver innovative solutions that drive growth, efficiency, and long-term success.',
  ctaLabel: 'Explore Services', ctaLink: '#services', image: null
});

const PUBLIC_SITE_URL = import.meta.env.VITE_PUBLIC_SITE_URL || 'https://opusbyte-public.onrender.com/';
// Cloudinary URLs get fl_attachment so the browser downloads the file instead of opening it.
const downloadUrl = url => (url && url.includes('/upload/') ? url.replace('/upload/', '/upload/fl_attachment/') : url);
const cmsLabel = { checking: 'Checking CMS…', connected: 'CMS is connected', disconnected: 'Database disconnected', unreachable: 'API unreachable' };

function App() {
  const [route, setRoute] = useState(routeFromHash);
  const [admin, setAdmin] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [toast, setToast] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const update = () => { setRoute(routeFromHash()); setMobileMenu(false); };
    window.addEventListener('hashchange', update);
    api('/auth/me').then(result => setAdmin(result.data.admin)).catch(() => setAdmin(null)).finally(() => setAuthChecked(true));
    return () => window.removeEventListener('hashchange', update);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const [cmsStatus, setCmsStatus] = useState('checking');
  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.VITE_API_URL || ''}/api/health`, { credentials: 'include' })
      .then(response => response.json().catch(() => ({})).then(payload => {
        if (active) setCmsStatus(response.ok && payload?.data?.database === 'connected' ? 'connected' : 'disconnected');
      }))
      .catch(() => { if (active) setCmsStatus('unreachable'); });
    return () => { active = false; };
  }, []);

  const login = async (email, password) => {
    try {
      const result = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      setAdmin(result.data.admin); setLoginError('');
    } catch (error) { setLoginError(error.message); }
  };

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setAdmin(null); window.location.hash = '#/overview';
  };

  if (!authChecked) return <div className="boot-screen"><span className="brand-mark"><img src="/Logo.svg" alt="OpusByte" /></span><div className="loader-line" /></div>;
  if (!admin) return <LoginPage onLogin={login} error={loginError} />;

  const currentSection = sections[route] ? route : null;
  const pageTitle = currentSection ? sections[currentSection].label : route === 'settings' ? 'Profile & settings' : 'Overview';
  return <div className="shell">
    <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#/overview" onClick={() => setMobileMenu(false)}><span className="brand-mark"><img src="/Logo.svg" alt="" /></span><span>OpusByte <small>CONTENT STUDIO</small></span></a>
      <p className="nav-caption">WORKSPACE</p>
      <nav className="navigation">
        <NavLink href="overview" active={route === 'overview'} icon={<LayoutDashboard size={18} />}>Overview</NavLink>
        <p className="nav-caption nav-spaced">CONTENT</p>
        {Object.entries(sections).map(([key, value]) => <NavLink key={key} href={key} active={route === key} icon={<span className="nav-glyph">{value.icon}</span>}>{value.label}</NavLink>)}
        <p className="nav-caption nav-spaced">ACCOUNT</p>
        <NavLink href="settings" active={route === 'settings'} icon={<Settings size={18} />}>Profile & settings</NavLink>
      </nav>
      <div className={`sidebar-bottom cms-${cmsStatus}`}><span className="online-dot" /> {cmsLabel[cmsStatus]} <small>OpusByte workspace</small></div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation"><Menu size={20} /></button>
        <div><span className="crumb">Workspace</span><span className="crumb-sep">/</span><strong>{pageTitle}</strong></div>
        <div className="topbar-actions">
          <a className="topbar-site-link" href={PUBLIC_SITE_URL} target="_blank" rel="noopener noreferrer" aria-label="Open OpusByte website in a new tab"><ExternalLink size={15} /><span className="topbar-link-text">View website</span></a>
          <div className="account-chip"><div className="avatar-mini">{admin.email.slice(0, 1).toUpperCase()}</div><span>{admin.email}</span><button title="Sign out" aria-label="Sign out" onClick={logout}><LogOut size={17} /></button></div>
        </div>
      </header>
      <div className="page-content">
        {currentSection ? <ContentPage type={currentSection} notify={setToast} /> : route === 'settings' ? <SettingsPage admin={admin} notify={setToast} /> : <OverviewPage admin={admin} cmsStatus={cmsStatus} />}
      </div>
    </main>
    {toast && <div className="toast"><Check size={17} />{toast}</div>}
  </div>;
}

function NavLink({ href, active, icon, children }) {
  return <a href={`#/${href}`} className={`nav-link ${active ? 'active' : ''}`}>{icon}<span>{children}</span>{active && <span className="nav-active-dot" />}</a>;
}

function LoginPage({ onLogin, error }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async event => { event.preventDefault(); setBusy(true); await onLogin(email, password); setBusy(false); };
  return <main className="login-page"><div className="login-decoration login-decoration-one" /><div className="login-decoration login-decoration-two" />
    <section className="login-card"><a className="brand login-brand" href="#"><span className="brand-mark"><img src="/Logo.svg" alt="" /></span><span>OpusByte <small>CONTENT STUDIO</small></span></a>
      <div className="login-icon"><ShieldCheck size={21} /></div><p className="eyebrow">ADMIN WORKSPACE</p><h1>Welcome back</h1><p className="login-subtitle">Sign in to manage your website content.</p>
      <form onSubmit={submit} className="login-form"><label>Email address<input autoComplete="username" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@opusbyte.com" required /></label>
        <label>Password<input autoComplete="current-password" type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter your password" required /></label>
        {error && <div className="form-error">{error}</div>}<button className="button button-primary login-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}<span>→</span></button>
      </form><p className="login-foot"><CircleHelp size={14} /> Admin accounts are provisioned securely.</p>
    </section><footer className="login-footer">© {new Date().getFullYear()} OpusByte <span>•</span> Content management</footer>
  </main>;
}

const DAY_MS = 86400000;
const startOfDay = value => { const date = new Date(value); date.setHours(0, 0, 0, 0); return date.getTime(); };
const timeAgo = value => {
  if (!value) return '';
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days < 30 ? `${days}d ago` : new Date(value).toLocaleDateString();
};
const sectionPalette = ['#191b0d', '#4d5a14', '#7d9a12', '#a9c634', '#c5e52b'];

function DonutChart({ segments, total, centerLabel }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  return <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={`${centerLabel}: ${total}`}>
    <circle cx="70" cy="70" r={radius} className="donut-track" />
    {total > 0 && segments.filter(segment => segment.value > 0).map(segment => {
      const length = (segment.value / total) * circumference;
      const element = <circle key={segment.label} cx="70" cy="70" r={radius} className="donut-segment" stroke={segment.color}
        strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)" />;
      offset += length;
      return element;
    })}
    <text x="70" y="68" textAnchor="middle" className="donut-value">{total}</text>
    <text x="70" y="88" textAnchor="middle" className="donut-label">{centerLabel}</text>
  </svg>;
}

function ActivityBars({ days }) {
  const max = Math.max(1, ...days.map(day => day.count));
  return <div className="bars">{days.map(day => <div className="bar-col" key={day.key}>
    <span className="bar-value">{day.count}</span>
    <div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max((day.count / max) * 100, day.count ? 6 : 0)}%` }} /></div>
    <span className="bar-label">{day.label}</span>
  </div>)}</div>;
}

function OverviewPage({ admin, cmsStatus }) {
  const [items, setItems] = useState({}); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { let active = true; Promise.all(Object.keys(sections).map(async type => [type, (await api(`/admin/content/${type}`)).data])).then(entries => { if (active) setItems(Object.fromEntries(entries)); }).catch(reason => { if (active) setError(reason.message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  const allItems = Object.values(items).flat();
  const total = allItems.length;
  const published = allItems.filter(item => item.status === 'published').length;
  const drafts = total - published;
  const today = startOfDay(Date.now());
  const days = Array.from({ length: 7 }, (_, index) => {
    const start = today - (6 - index) * DAY_MS;
    return { key: start, label: new Date(start).toLocaleDateString(undefined, { weekday: 'short' }), count: allItems.filter(item => item.createdAt && startOfDay(item.createdAt) === start).length };
  });
  const createdThisWeek = days.reduce((sum, day) => sum + day.count, 0);
  const sectionRows = Object.entries(sections).map(([type, section]) => ({ type, label: section.label, count: items[type]?.length || 0 }));
  const maxSection = Math.max(1, ...sectionRows.map(row => row.count));
  const recent = allItems.filter(item => item.updatedAt).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5);
  const statusLabel = cmsLabel[cmsStatus];

  return <>
    <div className="page-heading overview-heading">
      <div>
        <p className="eyebrow">YOUR CONTENT AT A GLANCE</p>
        <h1>Good to see <span className="accent-word">you.</span></h1>
        <p>Here’s what’s happening across your OpusByte website.</p>
      </div>
      <div className="overview-actions">
        <a className="button button-primary" href="#/services"><Plus size={17} /> Create content</a>
      </div>
    </div>
    {error && <div className="banner-error">{error}</div>}
    <div className="overview-grid">
      <section className="panel dash-card dash-activity">
        <div className="dash-card-head"><div><h3>Entries created</h3><p>Last 7 days</p></div><span className="dash-chip">{loading ? '—' : `${createdThisWeek} this week`}</span></div>
        {loading ? <div className="table-state">Loading…</div> : <ActivityBars days={days} />}
      </section>
      <section className="panel dash-card">
        <div className="dash-card-head"><div><h3>Content status</h3><p>Published vs drafts</p></div></div>
        <div className="donut-row">
          <DonutChart total={loading ? 0 : total} centerLabel="entries" segments={[
            { label: 'Published', value: published, color: '#6f8f12' },
            { label: 'Drafts', value: drafts, color: '#c5e52b' }
          ]} />
          <ul className="legend">
            <li><span className="swatch" style={{ background: '#6f8f12' }} />Published<strong>{loading ? '—' : published}</strong></li>
            <li><span className="swatch" style={{ background: '#c5e52b' }} />Drafts<strong>{loading ? '—' : drafts}</strong></li>
          </ul>
        </div>
      </section>
      <section className="panel dash-card">
        <div className="dash-card-head"><div><h3>Quick stats</h3><p>Across all sections</p></div></div>
        <div className="quick-grid">
          <div className="quick-tile"><span className="quick-icon"><LayoutDashboard size={16} /></span><strong>{loading ? '—' : total}</strong><span>Content entries</span></div>
          <div className="quick-tile"><span className="quick-icon"><Check size={16} /></span><strong>{loading ? '—' : published}</strong><span>Published</span></div>
          <div className="quick-tile"><span className="quick-icon"><Pencil size={16} /></span><strong>{loading ? '—' : drafts}</strong><span>Drafts</span></div>
          <div className="quick-tile"><span className="quick-icon"><Plus size={16} /></span><strong>{loading ? '—' : createdThisWeek}</strong><span>Added this week</span></div>
        </div>
      </section>
      <section className="panel dash-card">
        <div className="dash-card-head"><div><h3>Sections</h3><p>Entries per section</p></div></div>
        <div className="breakdown">{sectionRows.map((row, index) => <a href={`#/${row.type}`} key={row.type} className="breakdown-row">
          <div className="breakdown-top"><span>{row.label}</span><strong>{loading ? '—' : row.count}</strong></div>
          <div className="breakdown-track"><div className="breakdown-fill" style={{ width: `${(row.count / maxSection) * 100}%`, background: sectionPalette[index] }} /></div>
        </a>)}</div>
      </section>
      <section className="panel dash-card">
        <div className="dash-card-head"><div><h3>Recent activity</h3><p>Latest edits</p></div></div>
        {loading ? <div className="table-state">Loading…</div> : recent.length === 0 ? <p className="welcome-note">No content yet.</p> : <ul className="activity-list">
          {recent.map(item => <li key={item._id}>
            <span className="activity-dot" />
            <div style={{ minWidth: 0 }}><div className="activity-title">{displayName(item)}</div><div className="activity-meta">{sections[item.type]?.label} · {item.status === 'published' ? 'Published' : 'Draft'}</div></div>
            <span className="activity-time">{timeAgo(item.updatedAt)}</span>
          </li>)}
        </ul>}
      </section>
    </div>
    <p className="welcome-note">Signed in as <strong>{admin.email}</strong>. Changes are saved directly to the CMS database.</p>
  </>;
}

function ContentPage({ type, notify }) {
  const section = sections[type]; const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [search, setSearch] = useState(''); const [status, setStatus] = useState('all'); const [editing, setEditing] = useState(undefined); const [saving, setSaving] = useState(false); const [updatingStatus, setUpdatingStatus] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const result = await api(`/admin/content/${type}${status === 'all' ? '' : `?status=${status}`}`); setItems(result.data); } catch (reason) { setError(reason.message); } finally { setLoading(false); } }, [type, status]);
  useEffect(() => { load(); }, [load]);
  const shown = useMemo(() => items.filter(item => `${displayName(item)} ${JSON.stringify(item.data)}`.toLowerCase().includes(search.toLowerCase())), [items, search]);
  const create = () => setEditing({ data: type === 'hero' ? freshHero() : emptyData(type), status: 'draft', order: items.length, isNew: true });
  const save = async draft => {
    setSaving(true); try {
      const body = JSON.stringify({ data: draft.data, status: draft.status, order: Number(draft.order || 0) });
      if (draft.isNew) await api(`/admin/content/${type}`, { method: 'POST', body });
      else await api(`/admin/content/${type}/${draft._id}`, { method: 'PUT', body });
      setEditing(undefined); await load(); notify(`${section.singular} saved successfully.`);
    } catch (reason) { throw reason; } finally { setSaving(false); }
  };
  const remove = async item => {
    if (!window.confirm(`Delete “${displayName(item)}”? This can’t be undone.`)) return;
    try { await api(`/admin/content/${type}/${item._id}`, { method: 'DELETE' }); await load(); notify(`${section.singular} deleted.`); }
    catch (reason) { setError(reason.message); }
  };
  const toggleStatus = async item => {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    setUpdatingStatus(item._id); setError('');
    try {
      await api(`/admin/content/${type}/${item._id}`, {
        method: 'PUT',
        body: JSON.stringify({ data: item.data, status: nextStatus, order: Number(item.order || 0) })
      });
      await load();
      notify(`${displayName(item)} ${nextStatus === 'published' ? 'published' : 'moved to drafts'}.`);
    } catch (reason) { setError(reason.message); }
    finally { setUpdatingStatus(''); }
  };
  return <><div className="page-heading"><div><p className="eyebrow">CONTENT MANAGEMENT</p><h1>{section.label}</h1><p>Review, edit, and publish your {section.label.toLowerCase()} content.</p></div>{type !== 'hero' || items.length === 0 ? <button className="button button-primary" onClick={create}><Plus size={17} /> Add {section.singular}</button> : <button className="button button-primary" onClick={() => setEditing(items[0])}><Pencil size={16} /> Edit hero</button>}</div>
    {error && <div className="banner-error">{error}<button onClick={load}>Retry</button></div>}
    <section className="panel content-panel"><div className="table-toolbar"><label className="search-box"><Search size={17} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder={`Search ${section.label.toLowerCase()}…`} /></label><label className="select-wrap"><select value={status} onChange={event => setStatus(event.target.value)}><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option></select><ChevronDown size={15} /></label><span className="result-count">{shown.length} {shown.length === 1 ? 'entry' : 'entries'}</span></div>
      <div className="table-scroll"><table><thead><tr><th>CONTENT</th><th>STATUS</th><th>ORDER</th><th>UPDATED</th><th className="actions-head">ACTIONS</th></tr></thead><tbody>
        {loading ? <tr><td colSpan="5"><div className="table-state"><span className="loader-line" />Loading {section.label.toLowerCase()}…</div></td></tr> : !shown.length ? <tr><td colSpan="5"><div className="table-state"><span className="empty-icon">{section.icon}</span><strong>{search ? 'No matching content' : `No ${section.label.toLowerCase()} yet`}</strong><span>{search ? 'Try a different search.' : 'Add the first entry to get started.'}</span>{!search && type !== 'hero' && <button className="button button-soft" onClick={create}><Plus size={15} /> Add {section.singular}</button>}</div></td></tr> : shown.map(item => <tr key={item._id}><td><div className="content-identity">{item.data?.image?.url ? <ViewableImage url={item.data.image.url} alt={displayName(item)} /> : <span className="content-placeholder">{section.icon}</span>}<div><strong>{displayName(item)}</strong><small>{item.data?.category || item.data?.role || item.data?.designation || item.data?.description || 'Content entry'}</small></div></div></td><td><button type="button" className={`status-pill status-toggle ${item.status}`} disabled={updatingStatus === item._id} title={item.status === 'published' ? 'Click to move to drafts' : 'Click to publish'} onClick={() => toggleStatus(item)}>{updatingStatus === item._id ? 'Saving…' : item.status === 'published' ? 'Published' : 'Draft'}</button></td><td><span className="order-value"><ArrowDownUp size={13} />{item.order}</span></td><td><span className="date-cell">{new Date(item.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span></td><td><div className="row-actions"><button aria-label={`Edit ${displayName(item)}`} title="Edit" onClick={() => setEditing(item)}><Pencil size={16} /></button><button aria-label={`Delete ${displayName(item)}`} title="Delete" className="danger-action" onClick={() => remove(item)}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div>
    </section>{editing && <EditorModal type={type} initial={editing} saving={saving} notify={notify} onClose={() => setEditing(undefined)} onSave={save} />}
  </>;
}

function EditorModal({ type, initial, onClose, onSave, saving, notify }) {
  const [draft, setDraft] = useState(() => ({ ...initial, data: { ...emptyData(type), ...initial.data } }));
  const [formError, setFormError] = useState('');
  const [uploadsInProgress, setUploadsInProgress] = useState(0);
  const stagedAssets = useRef(new Set());
  const update = (key, value) => setDraft(current => ({ ...current, data: { ...current.data, [key]: value } }));
  const cleanup = async ids => {
    if (!ids.length) return;
    await api('/uploads/cleanup', { method: 'POST', body: JSON.stringify({ publicIds: ids }) });
  };
  const close = async () => {
    if (uploadsInProgress) { notify('Wait for the image upload to finish before closing.'); return; }
    try { await cleanup([...stagedAssets.current]); }
    catch { notify('The edit closed, but an unused upload could not be removed from Cloudinary.'); }
    onClose();
  };
  const submit = async event => {
    event.preventDefault(); setFormError('');
    let saved = false;
    try {
      await onSave(draft);
      saved = true;
      const kept = new Set([draft.data?.image?.publicId, ...(draft.data?.gallery || []).map(image => image?.publicId)].filter(Boolean));
      await cleanup([...stagedAssets.current].filter(publicId => !kept.has(publicId)));
    } catch (reason) {
      if (!saved) setFormError(reason.message);
      else notify('Content was saved, but an unused upload could not be removed from Cloudinary.');
    }
  };
  const noteUploaded = publicId => stagedAssets.current.add(publicId);
  useEffect(() => { const onKey = event => { if (event.key === 'Escape') close(); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [close]);
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}><section className="editor-modal" role="dialog" aria-modal="true" aria-labelledby="editor-title"><header className="modal-header"><div><p className="eyebrow">{initial.isNew ? 'NEW ENTRY' : 'EDIT ENTRY'}</p><h2 id="editor-title">{initial.isNew ? `Add ${sections[type].singular}` : `Edit ${sections[type].singular}`}</h2></div><button type="button" className="icon-button" onClick={close} aria-label="Close" disabled={uploadsInProgress > 0}><X size={19} /></button></header>
    <form onSubmit={submit}><div className="modal-body"><div className="form-grid">{sections[type].fields.map(([key, label, kind, required]) => <EditorField key={key} type={type} fieldKey={key} label={label} kind={kind} required={required} value={draft.data[key]} onChange={value => update(key, value)} onUploaded={noteUploaded} onUploadStart={() => setUploadsInProgress(count => count + 1)} onUploadEnd={() => setUploadsInProgress(count => Math.max(0, count - 1))} />)}</div>
      <div className="form-divider" /><div className="form-grid metadata-grid"><label>Publishing status<select value={draft.status} onChange={event => setDraft({ ...draft, status: event.target.value })}><option value="draft">Draft</option><option value="published">Published</option></select><small>Only published content appears on the public site.</small></label><label>Display order<input type="number" min="0" value={draft.order ?? 0} onChange={event => setDraft({ ...draft, order: event.target.value })} /><small>Lower numbers appear first.</small></label></div>
      {formError && <div className="form-error">{formError}</div>}</div><footer className="modal-footer"><button type="button" className="button button-quiet" onClick={close} disabled={uploadsInProgress > 0}>Cancel</button><button type="submit" className="button button-primary" disabled={saving || uploadsInProgress > 0}>{saving ? 'Saving…' : uploadsInProgress ? 'Uploading…' : <><Check size={16} /> Save changes</>}</button></footer></form>
  </section></div>;
}

function EditorField({ type, fieldKey, label, kind, required, value, onChange, onUploaded, onUploadStart, onUploadEnd }) {
  const [localError, setLocalError] = useState('');
  if (kind === 'image') return <ImageField type={type} label={label} value={value} onChange={onChange} onUploaded={onUploaded} onUploadStart={onUploadStart} onUploadEnd={onUploadEnd} />;
  if (kind === 'gallery') return <GalleryField value={value || []} onChange={onChange} onUploaded={onUploaded} onUploadStart={onUploadStart} onUploadEnd={onUploadEnd} />;
  if (kind === 'socials') return <SocialsField value={value || []} onChange={onChange} />;
  if (kind === 'textarea') return <label className="field-wide">{label}<textarea rows="4" value={value || ''} required={required} onChange={event => onChange(event.target.value)} /></label>;
  if (kind === 'list') return <ListInput label={label} value={value} onChange={onChange} />;
  if (kind === 'json') return <label className="field-wide">{label}<textarea rows="4" value={JSON.stringify(value || [], null, 2)} onChange={event => { try { onChange(JSON.parse(event.target.value)); setLocalError(''); } catch { setLocalError('Enter valid JSON.'); } }} /><small>Example: <code>[{`{"label":"LinkedIn","url":"https://linkedin.com/in/name"}`}]</code></small>{localError && <small className="inline-error">{localError}</small>}</label>;
  if (kind === 'number') return <label>{label}<input type="number" min="1" max="5" value={value ?? 5} required={required} onChange={event => onChange(Number(event.target.value))} /></label>;
  return <label>{label}<input type="text" value={value || ''} required={required} onChange={event => onChange(event.target.value)} /></label>;
}

// Full-size view with download. Rendered in a portal so overflow/transform on parents cannot clip it.
function ImageViewer({ url, title, onClose }) {
  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const stop = event => event.stopPropagation();
  return createPortal(<div className="image-viewer" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
    <div className="image-viewer-bar" onClick={stop}>
      <span className="image-viewer-title">{title}</span>
      <div className="image-viewer-actions">
        <a className="image-viewer-btn" href={downloadUrl(url)} download onClick={stop}><Download size={16} /> Download</a>
        <a className="image-viewer-btn" href={url} target="_blank" rel="noopener noreferrer" onClick={stop}><ExternalLink size={16} /> Open</a>
        <button type="button" className="image-viewer-btn image-viewer-close" onClick={onClose} aria-label="Close preview"><X size={16} /></button>
      </div>
    </div>
    <img src={url} alt={title} onClick={stop} />
  </div>, document.body);
}

// Click any image to view it full size; the viewer offers download.
function ViewableImage({ url, alt, className }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return <>
    <img src={url} alt={alt} className={`viewable-image ${className || ''}`} title="Click to view" role="button" tabIndex={0}
      onClick={event => { event.stopPropagation(); setOpen(true); }}
      onKeyDown={event => { if (event.key === 'Enter') setOpen(true); }} />
    {open && <ImageViewer url={url} title={alt} onClose={close} />}
  </>;
}

// Keeps the raw typed text so commas and spaces are not removed while typing.
// The parsed array is only sent upward.
function ListInput({ label, value, onChange }) {
  const toText = next => (Array.isArray(next) ? next.join(', ') : next || '');
  const [text, setText] = useState(() => toText(value));
  const lastValue = useRef(value);
  useEffect(() => {
    if (value !== lastValue.current) { lastValue.current = value; setText(toText(value)); }
  }, [value]);
  return <label>{label}<input value={text} placeholder="Separate items with commas" onChange={event => {
    const raw = event.target.value;
    const parsed = raw.split(',').map(part => part.trim()).filter(Boolean);
    setText(raw);
    lastValue.current = parsed;
    onChange(parsed);
  }} /><small>Enter each item separated by a comma.</small></label>;
}

function ImageField({ type, label, value, onChange, onUploaded, onUploadStart, onUploadEnd }) {
  const [uploading, setUploading] = useState(false); const [error, setError] = useState('');
  const upload = async file => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Choose an image file.');
    if (file.size > 8 * 1024 * 1024) return setError('Images must be 8 MB or smaller.');
    setUploading(true); setError(''); onUploadStart();
    try {
      const signed = (await api('/uploads/signature', { method: 'POST', body: JSON.stringify({ section: type }) })).data;
      const body = new FormData(); body.append('file', file); body.append('api_key', signed.apiKey); body.append('timestamp', signed.timestamp); body.append('folder', signed.folder); body.append('public_id', signed.publicId); body.append('signature', signed.signature);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, { method: 'POST', body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || 'Upload failed.');
      onUploaded(result.public_id);
      onChange({ url: result.secure_url, publicId: result.public_id });
    } catch (reason) { setError(reason.message); } finally { setUploading(false); onUploadEnd(); }
  };
  return <div className="image-field"><span className="field-label">{label}</span><div className="image-upload-box">{value?.url ? <><ViewableImage url={value.url} alt="Selected image" /><button type="button" className="image-remove" onClick={() => onChange(null)} aria-label="Remove image"><X size={14} /></button></> : <span className="upload-placeholder"><CloudUpload size={20} />Select an image</span>}<label className={`upload-button ${uploading ? 'disabled' : ''}`}><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={event => upload(event.target.files?.[0])} />{uploading ? 'Uploading…' : value?.url ? 'Replace image' : 'Choose image'}</label></div>{value?.url && <a className="image-download" href={downloadUrl(value.url)} download><Download size={14} /> Download image</a>}
<small>JPEG, PNG, WebP or AVIF · up to 8 MB</small>{error && <small className="inline-error">{error}</small>}</div>;
}

function SocialsField({ value, onChange }) {
  const update = (index, key, next) => onChange(value.map((item, position) => position === index ? { ...item, [key]: next } : item));
  return <div className="socials-field field-wide"><div className="socials-title"><span className="field-label">Social links</span><button type="button" className="button button-soft" onClick={() => onChange([...value, { label: '', url: '' }])}><Plus size={14} /> Add link</button></div>{value.length === 0 ? <small className="socials-empty">No social links added.</small> : value.map((item, index) => <div className="social-row" key={index}><input aria-label="Social network label" placeholder="LinkedIn" value={item.label || ''} onChange={event => update(index, 'label', event.target.value)} /><input aria-label="Social profile URL" type="url" placeholder="https://…" value={item.url || ''} onChange={event => update(index, 'url', event.target.value)} /><button type="button" className="social-remove" onClick={() => onChange(value.filter((_, position) => position !== index))} aria-label="Remove social link"><X size={15} /></button></div>)}</div>;
}

function GalleryField({ value, onChange, onUploaded, onUploadStart, onUploadEnd }) {
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const upload = async file => {
    if (!file) return; if (file.size > 8 * 1024 * 1024 || !file.type.startsWith('image/')) return setError('Choose an image under 8 MB.');
    setBusy(true); setError(''); onUploadStart(); try {
      const signed = (await api('/uploads/signature', { method: 'POST', body: JSON.stringify({ section: 'projects' }) })).data;
      const body = new FormData(); body.append('file', file); for (const key of ['apiKey', 'timestamp', 'folder', 'publicId', 'signature']) body.append(key === 'apiKey' ? 'api_key' : key === 'publicId' ? 'public_id' : key, signed[key]);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, { method: 'POST', body }); const result = await response.json(); if (!response.ok) throw new Error(result.error?.message || 'Upload failed.'); onUploaded(result.public_id); onChange([...(value || []), { url: result.secure_url, publicId: result.public_id }]);
    } catch (reason) { setError(reason.message); } finally { setBusy(false); onUploadEnd(); }
  };
  return <div className="image-field field-wide"><span className="field-label">Gallery images</span><div className="gallery-previews">{(value || []).map((image, index) => <div key={image.publicId || index}><ViewableImage url={image.url} alt={`Gallery image ${index + 1}`} /><button type="button" onClick={() => onChange(value.filter((_, position) => position !== index))} aria-label={`Remove gallery image ${index + 1}`}><X size={13} /></button></div>)}<label className="gallery-add"><input type="file" accept="image/*" disabled={busy} onChange={event => upload(event.target.files?.[0])} /><Plus size={18} />{busy ? 'Uploading' : 'Add image'}</label></div>{error && <small className="inline-error">{error}</small>}</div>;
}

function SettingsPage({ admin, notify }) {
  const [currentPassword, setCurrentPassword] = useState(''); const [newPassword, setNewPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async event => { event.preventDefault(); setError(''); if (newPassword !== confirm) return setError('New password and confirmation do not match.'); setBusy(true); try { await api('/auth/password', { method: 'PATCH', body: JSON.stringify({ currentPassword, newPassword }) }); notify('Password changed. Sign in again with the new password.'); setTimeout(() => window.location.reload(), 800); } catch (reason) { setError(reason.message); } finally { setBusy(false); } };
  return <><div className="page-heading"><div><p className="eyebrow">ACCOUNT</p><h1>Profile & settings</h1><p>Manage your admin account and sign-in security.</p></div></div><section className="panel settings-panel"><div className="settings-account"><div className="settings-avatar">{admin.email.slice(0, 1).toUpperCase()}</div><div><strong>{admin.email}</strong><span>Administrator account</span></div><span className="status-pill published">Active</span></div><div className="settings-divider" /><div className="panel-heading settings-title"><div><h2>Change password</h2><p>Use at least 12 characters. You’ll need to sign in again after changing it.</p></div></div><form className="settings-form" onSubmit={submit}><label>Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} required /></label><label>New password<input type="password" minLength="12" autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.target.value)} required /><small>At least 12 characters.</small></label><label>Confirm new password<input type="password" minLength="12" autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} required /></label>{error && <div className="form-error">{error}</div>}<button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button></form></section></>;
}

export default App;