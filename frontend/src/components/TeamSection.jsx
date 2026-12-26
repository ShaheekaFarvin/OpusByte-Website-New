import React, { useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { ContentMessage, safeExternalLink } from '../useCmsContent';

function TeamCard({ member }) {
  const trigger = useRef(null);
  const [mode, setMode] = useState(null);
  const active = mode !== null;

  const closeProfile = () => {
    setMode(null);
    trigger.current?.focus({ preventScroll: true });
  };

  return (
    <article
      className={`team-card${active ? ' is-open' : ''}`}
      onPointerEnter={event => { if (event.pointerType === 'mouse' && !active) setMode('hover'); }}
      onPointerLeave={event => {
        if (mode === 'hover' && !event.currentTarget.querySelector(':focus-visible')) setMode(null);
      }}
      onBlur={event => {
        const card = event.currentTarget;
        if (mode === 'hover' && !card.contains(event.relatedTarget) && !card.matches(':hover')) setMode(null);
      }}
      onKeyDown={event => { if (event.key === 'Escape' && active) closeProfile(); }}
    >
      <button type="button" ref={trigger} className="team-trigger" aria-expanded={active} aria-controls={`team-profile-${member.id}`} onClick={() => setMode(active ? null : 'pinned')}>
        <span className="team-box-stage"><img loading="lazy" decoding="async" src={member.image?.url || member.image || `${import.meta.env.BASE_URL}Logo.svg`} alt={member.image ? member.name : ''} /></span>
        <span className="team-base-info"><strong>{member.name}</strong><span className="team-role">{member.role}</span></span>
      </button>

      <div className="team-profile" id={`team-profile-${member.id}`} aria-hidden={!active}>
        <div className="team-profile-header">
          <img src={`${import.meta.env.BASE_URL}Logo.svg`} alt="OpusByte" width="42" height="42" />
          <span className="team-eyebrow">{member.label || member.role}</span>
          <button type="button" className="team-close" tabIndex={active ? 0 : -1} aria-label={`Close ${member.name}'s profile`} onClick={closeProfile}><X size={17} /></button>
        </div>
        <div className="team-profile-copy">
          <h3>{member.name}</h3>
          <p className="team-role">{member.title || member.role}</p>
          <p className="team-bio">{member.bio}</p>
          {!!member.skills?.length && <ul className="team-skills-row">{member.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>}
          {!!member.socials?.length && <div className="team-social-row">
            {member.socials.map(social => {
              const href = safeExternalLink(social.url);
              return href && <a key={`${social.label}-${href}`} href={href} target="_blank" rel="noopener noreferrer" tabIndex={active ? 0 : -1} aria-label={`${member.name} on ${social.label}`}>
                {social.label} <ArrowUpRight size={16} aria-hidden="true" />
              </a>;
            })}
          </div>}
        </div>
      </div>
    </article>
  );
}

export default function TeamSection({ members = [], teamState }) {
  return (
    <section className="team-two" id="team">
      <div className="container">
        <div className="sec-title text-center">
          <h2>The <span className="text-glow-accent">Engineering Minds</span> at OpusByte</h2>
          <p className="sec-subtitle">A Team of Experienced Professionals who understand your business, solve complex challenges, and build technology that grows with you.</p>
        </div>
        {members.length ? <div className="team-grid">{members.map(member => <TeamCard key={member.id} member={member} />)}</div> : <ContentMessage loading={teamState.loading} error={teamState.error} label="team members" />}
      </div>
    </section>
  );
}
