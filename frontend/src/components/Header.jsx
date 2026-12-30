import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Briefcase, Building2, Home, Layers, Mail, MessageSquare, Phone, Settings, Users } from 'lucide-react';
import { contactEmail } from '../contact';
import './Header.css';

const links = [
  ['hero', 'Home'],
  ['about', 'About'],
  ['services', 'Services'],
  ['portfolio', 'Our Works'],
  ['team', 'Meet the Team'],
  ['testimonials', 'Our Clients'],
  ['process', 'Methodology']
];
const navIcons = {
  hero: Home,
  about: Building2,
  services: Layers,
  portfolio: Briefcase,
  team: Users,
  testimonials: MessageSquare,
  process: Settings
};

const pathForSection = id => ({
  hero: '/home',
  about: '/about',
  services: '/services',
  portfolio: '/our-works',
  team: '/meet-the-team',
  testimonials: '/our-clients',
  process: '/methodology',
  footer: '/contact'
}[id] || `/${id}`);
const sectionForPath = pathname => {
  const slug = pathname.split('/').filter(Boolean).at(-1);
  return ({
    home: 'hero',
    about: 'about',
    services: 'services',
    'our-works': 'portfolio',
    'meet-the-team': 'team',
    'our-clients': 'testimonials',
    methodology: 'process',
    contact: 'footer'
  }[slug] || slug || 'hero');
};

function useSectionNavigation(header) {
  const [active, setActive] = useState('hero');

  useEffect(() => {
    const bar = header.current;
    const sections = [...new Set([...links.map(([id]) => id), 'footer'])]
      .map(id => document.getElementById(id)).filter(Boolean);
    let navigating = false;
    let lastScrollY = window.scrollY;
    let observer;
    let timer;
    let line;

    // Use document position, since About and Services appear in a different menu order.
    const syncActive = () => {
      if (navigating) return;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let current = 'hero';
      let nearest = -Infinity;
      for (const section of sections) {
        const top = section.getBoundingClientRect().top;
        if (top <= line && top > nearest) {
          current = section.id;
          nearest = top;
        }
      }
      setActive(atBottom ? 'footer' : current);
    };

    const observe = () => {
      observer?.disconnect();
      line = Math.round(Math.max(bar.offsetHeight + 16, window.innerHeight * 0.28));
      const bottom = Math.max(0, window.innerHeight - line);
      observer = new IntersectionObserver(syncActive, {
        rootMargin: `0px 0px -${bottom}px 0px`
      });
      sections.forEach(section => observer.observe(section));
      syncActive();
    };

    const finish = () => {
      clearTimeout(timer);
      navigating = false;
      syncActive();
    };
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      bar.toggleAttribute('data-compact', y > 50);
      // Ignore small trackpad movements so the bar doesn't flicker at rest.
      if (y <= 50 || navigating || bar.classList.contains('menu-open')) {
        bar.removeAttribute('data-hidden');
        lastScrollY = y;
      } else if (Math.abs(y - lastScrollY) >= 6) {
        bar.toggleAttribute('data-hidden', y > lastScrollY);
        lastScrollY = y;
      }
      clearTimeout(timer);
      timer = setTimeout(finish, 140);
    };

    // Keep the selected section active while a smooth jump passes intermediate sections.
    const moveTo = (section, instant = false) => {
      const styles = getComputedStyle(bar);
      const offset = parseFloat(styles.getPropertyValue('--nav-compact-top'))
        + parseFloat(styles.getPropertyValue('--nav-compact-height'));
      const top = section.getBoundingClientRect().top + window.scrollY;
      navigating = true;
      setActive(section.id);
      window.scrollTo({
        top: section.id === 'hero' ? 0 : Math.max(0, top - offset),
        behavior: instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant' : 'smooth'
      });
      onScroll();
    };

    const followPath = () => {
      const legacyId = window.location.hash.slice(1);
      const routeId = legacyId || sectionForPath(window.location.pathname);
      const section = sections.find(item => item.id === routeId);
      if (legacyId && section) history.replaceState(null, '', pathForSection(section.id));
      if (section) moveTo(section, true);
      else finish();
    };
    const navigate = event => {
      const link = event.target.closest('a[href^="/"]');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const target = new URL(link.href, window.location.href);
      if (target.origin !== window.location.origin) return;
      const section = sections.find(item => item.id === sectionForPath(target.pathname));
      if (!section) return;
      event.preventDefault();
      if (window.location.pathname !== target.pathname) history.pushState(null, '', target.pathname);
      moveTo(section);
      if (event.detail === 0) {
        const hadTabIndex = section.hasAttribute('tabindex');
        if (!hadTabIndex) section.tabIndex = -1;
        section.focus({ preventScroll: true });
        if (!hadTabIndex) section.removeAttribute('tabindex');
      }
    };

    observe();
    onScroll();
    const frame = requestAnimationFrame(followPath);
    document.addEventListener('click', navigate);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', observe);
    window.addEventListener('popstate', followPath);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener('click', navigate);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', observe);
      window.removeEventListener('popstate', followPath);
    };
  }, [header]);

  return active;
}

export default function Header() {
  const header = useRef(null);
  const toggle = useRef(null);
  const [open, setOpen] = useState(false);
  const active = useSectionNavigation(header);
  const currentLink = !open && active === 'process' ? 'team' : active;

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const outside = event => {
      if (!header.current.contains(event.target)) close();
    };
    const escape = event => {
      if (event.key === 'Escape') {
        close();
        toggle.current.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 1121px)');
    desktop.addEventListener('change', close);
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      desktop.removeEventListener('change', close);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);
  const contactButton = (
    <a className="nav-cta" href={pathForSection('footer')} onClick={closeMenu}>
      Get in Touch
      <span><ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" /></span>
    </a>
  );

  return (
    <header className={`main-header${open ? ' menu-open' : ''}`} ref={header}>
      <div className="nav-overlay" aria-hidden="true" onClick={closeMenu} />
      <div className="nav-bar">
        <a className="nav-brand" href={pathForSection('hero')} onClick={closeMenu} aria-label="OpusByte home">
          <span className="nav-mark">
            <img src={`${import.meta.env.BASE_URL}Logo.svg`} alt="OpusByte Logo" width="32" height="32" />
          </span>
          <span>
            OpusByte
            <span className="nav-tagline">Your Technology Partner</span>
          </span>
        </a>
        <button
          className="nav-toggle"
          type="button"
          ref={toggle}
          aria-expanded={open}
          aria-controls="primary-nav"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          onClick={() => setOpen(value => !value)}
        >
          <span /><span />
        </button>
        <nav className="primary-nav" id="primary-nav" aria-label="Main navigation">
          {links.map(([id, label], index) => (
            <a
              key={id}
              className={`nav-link${id === 'process' ? ' nav-mobile-only' : ''}`}
              href={pathForSection(id)}
              aria-current={currentLink === id ? 'location' : undefined}
              style={{ '--order': index }}
              onClick={closeMenu}
            >
              {navIcons[id] && <span className="nav-link-icon" aria-hidden="true">
                {React.createElement(navIcons[id], {
                  size: 21,
                  strokeWidth: 1.9,
                  style: { '--mobile-nav-icon-gradient': `url(#mobile-nav-icon-${id})` }
                }, <defs>
                  <linearGradient id={`mobile-nav-icon-${id}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#11130d" />
                    <stop offset="100%" stopColor="#849445" />
                  </linearGradient>
                </defs>)}
              </span>}
              <span>{label}</span>
            </a>
          ))}
          {contactButton}
          <div className="nav-contacts">
            <a href="tel:+94752958134" onClick={closeMenu}><Phone size={15} />+94 75 295 8134</a>
            <a href={`mailto:${contactEmail}`} onClick={closeMenu}><Mail size={15} />{contactEmail}</a>
          </div>
        </nav>
        {contactButton}
      </div>
    </header>
  );
}
