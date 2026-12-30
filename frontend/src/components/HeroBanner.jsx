import React from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import HeroIllustration from './HeroIllustration';
import { ContentMessage, safeCmsLink } from '../useCmsContent';

function HeroTagline({ children }) {
  return (
    <div className="hero-tagline">
      <svg className="tagline-pass" viewBox="0 0 36 28" aria-hidden="true">
        <defs>
          <linearGradient id="pass-steel" x2=".4" y2="1">
            <stop stopColor="#135b2a" />
            <stop offset=".38" stopColor="#1b8335" />
            <stop offset=".52" stopColor="#77ce91" />
            <stop offset=".66" stopColor="#1b8335" />
            <stop offset="1" stopColor="#104f26" />
          </linearGradient>
          <clipPath id="pass-brush">
            <path d="M1 14 C3 11 5 10 7 12 C9 14 10 17 11 19
              C17 11 27 3 35 1 C27 6 19 15 13 25
              C11 28 8 27 7 24 C5 19 4 15 1 14Z" />
          </clipPath>
          <linearGradient id="pass-sheen">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".5" stopColor="white" stopOpacity=".72" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g clipPath="url(#pass-brush)">
          <path className="pass-ink" pathLength="100" stroke="url(#pass-steel)" strokeWidth="9"
            d="M1 13 Q6 11 10 24 Q22 7 35 1" />
          <rect className="pass-glint" x="-10" width="9" height="28" fill="url(#pass-sheen)" />
        </g>
      </svg>
      <span>{children}</span>
    </div>
  );
}

export default function HeroBanner({ hero, heroState, services, onOpenVideo, onSelectDetail }) {
  const heroHeading = hero
    ? [hero.heading, hero.highlightedHeading, hero.trailingHeading].filter(Boolean).join(' ')
    : '';
  const addBrandToHeading = heroHeading && !/opusbyte/i.test(heroHeading);
  return (
    <section className="banner-three" id="hero">
      <svg className="hero-frames" aria-hidden="true">
        <defs>
          <pattern id="hero-frame-pattern" patternUnits="userSpaceOnUse" width="144" height="88" patternTransform="rotate(-32)">
            <g fill="none" stroke="#849445" strokeWidth="1.5">
              <rect x="6" y="6" width="112" height="56" rx="4" />
              <rect x="24" y="23" width="112" height="56" rx="4" opacity=".7" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-frame-pattern)" />
      </svg>
      <div className="container">
        <div className="banner-three-grid">
          {/* Left Content Column */}
          <div className="banner-content">
            {hero ? <>
              {hero.eyebrow && <HeroTagline>{hero.eyebrow}</HeroTagline>}
              <h1>
                {hero.heading}{hero.highlightedHeading && <> <span className="text-glow-accent">{hero.highlightedHeading}</span></>}{hero.trailingHeading && <> {hero.trailingHeading}</>}
              </h1>
              <p className="hero-desc">{hero.description}</p>
              <div className="banner-btn-group">
                <a href={safeCmsLink(hero.ctaLink, '#services')} className="thm-btn">
                  {hero.ctaLabel || 'Explore Services'} <ArrowUpRight size={16} />
                </a>
                <button type="button" className="video-trigger-btn" onClick={onOpenVideo}>
                  <span className="play-pulse-circle">
                    <span className="play-ripple ripple-one" aria-hidden="true" />
                    <span className="play-ripple ripple-two" aria-hidden="true" />
                    <span className="play-ripple ripple-three" aria-hidden="true" />
                    <Play size={16} fill="currentColor" />
                  </span>
                  <span className="video-btn-text"><span className="label">Watch Company</span><span className="title">Overview Video</span></span>
                  <span className="video-arrow-circle" aria-hidden="true"><ArrowUpRight size={23} /></span>
                </button>
              </div>
            </> : heroState.loading ? (
              <div className="hero-loading" role="status" aria-label="Loading hero content">
                <h3>Software, Mobile, Cloud, AI &amp; Web Development in Sri Lanka</h3>
                <span className="hero-loading-spinner" aria-hidden="true" />
              </div>
            ) : <>
              <h3>OpusByte Software, Mobile, Cloud, AI &amp; Web Development in Sri Lanka</h3>
              <ContentMessage loading={false} error={heroState.error} label="hero content" />
            </>}
          </div>

          <HeroIllustration services={services} heroImage={hero?.image?.url} onSelectDetail={onSelectDetail} />
        </div>
      </div>
    </section>
  );
}
