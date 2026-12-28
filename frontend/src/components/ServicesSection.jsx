import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { serviceDetail } from '../services';
import { ContentMessage } from '../useCmsContent';

function ServiceHeading({ item, mobile = false }) {
  const Title = mobile ? 'span' : 'h3';
  return (
    <>
      <span className="service-card-index">{item.num}</span>
      <Title className="service-card-title">{item.title}</Title>
      <span className="service-photo">
        <img
          src={item.image?.url || item.image || `${import.meta.env.BASE_URL}services/${item.artwork || 'software'}.webp`}
          alt=""
          width="800"
          height="720"
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      </span>
    </>
  );
}

function ServiceFlowCard({ item, onSelect, active, distance, offset }) {
  return (
    <div
      className={`service-flow-card service-glass service-card-offset-${offset} ${active ? 'is-active' : ''} ${distance > 1 ? 'is-outer' : ''} ${distance > 2 ? 'is-hidden' : ''}`}
      role="button"
      tabIndex={distance > 2 ? -1 : 0}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
    >
      <div className="service-title-row">
        <ServiceHeading item={item} />
      </div>

      <p>{item.description}</p>

      <span className="service-card-link">
        <span>View Details</span>
        <ArrowRight size={18} aria-hidden="true" />
      </span>
    </div>
  );
}

function ServicesCarousel({ services, onSelect }) {
  const viewport = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const hovered = useRef(false);
  const wheel = useRef({ delta: 0, locked: false, timer: null });
  const scrollPaused = useRef(false);
  const scrollResume = useRef(null);
  const [active, setActive] = useState(Math.min(window.matchMedia('(max-width: 768px)').matches ? 0 : 3, Math.max(0, services.length - 1)));

  useEffect(() => {
    const initial = Math.min(window.matchMedia('(max-width: 768px)').matches ? 0 : 3, Math.max(0, services.length - 1));
    setActive(initial);
  }, [services.length]);

  useEffect(() => {
    if (services.length < 2 || navigator.maxTouchPoints > 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      if (!hovered.current && !scrollPaused.current) setActive(current => (current + 1) % services.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [services.length]);

  useEffect(() => () => {
    window.clearTimeout(wheel.current.timer);
    window.clearTimeout(scrollResume.current);
  }, []);

  const pauseAutoplayBriefly = () => {
    scrollPaused.current = true;
    window.clearTimeout(scrollResume.current);
    scrollResume.current = window.setTimeout(() => { scrollPaused.current = false; }, 900);
  };

  const step = direction => {
    if (!services.length) return;
    const next = (active + direction + services.length) % services.length;
    if (window.matchMedia('(max-width: 768px)').matches) scrollToService(next);
    else setActive(next);
  };
  const scrollToService = index => {
    const row = viewport.current;
    const card = row?.querySelectorAll('.service-flow-card')[index];
    if (!row || !card) return;
    const rowStyle = window.getComputedStyle(row);
    const insetStart = Number.parseFloat(rowStyle.paddingLeft) || 0;
    row.scrollTo({
      left: card.offsetLeft + insetStart - (row.clientWidth - card.offsetWidth) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  };
  const relativeOffset = index => {
    const count = services.length;
    if (!count) return 0;
    const half = Math.floor(count / 2);
    return ((index - active + half) % count + count) % count - half;
  };
  const goTo = index => {
    if (suppressClick.current) return;
    if (window.matchMedia('(max-width: 768px)').matches && index !== active) {
      scrollToService(index);
      return;
    }
    if (index === active) onSelect(services[index]);
    else setActive(index);
  };

  const startDrag = e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { x: e.clientX, pointerType: e.pointerType };
  };
  const moveDrag = e => {
    if (!drag.current || (e.pointerType === 'mouse' && !(e.buttons & 1))) return;
    const dx = e.clientX - drag.current.x;
    if (drag.current.pointerType !== 'mouse') {
      if (Math.abs(dx) > 12) suppressClick.current = true;
      return;
    }
    const row = e.currentTarget;
    if (!row.hasPointerCapture(e.pointerId)) {
      if (Math.abs(dx) < 6) return;
      row.setPointerCapture(e.pointerId);
      row.classList.add('is-dragging');
    }
    if (Math.abs(dx) > 12) row.classList.add('is-dragging');
  };
  const stopDrag = e => {
    const dx = drag.current ? e.clientX - drag.current.x : 0;
    const pointerType = drag.current?.pointerType;
    if (pointerType === 'mouse' && Math.abs(dx) > 45) {
      pauseAutoplayBriefly();
      step(dx < 0 ? 1 : -1);
    }
    if (pointerType !== 'mouse' && suppressClick.current) {
      window.setTimeout(() => { suppressClick.current = false; }, 0);
    }
    drag.current = null;
    viewport.current?.classList.remove('is-dragging');
  };

  const syncActiveFromScroll = e => {
    const row = e.currentTarget;
    const center = row.getBoundingClientRect().left + row.clientWidth / 2;
    let nearestIndex = 0;
    let nearestDistance = Infinity;
    row.querySelectorAll('.service-flow-card').forEach((card, index) => {
      const bounds = card.getBoundingClientRect();
      const distance = Math.abs(bounds.left + bounds.width / 2 - center);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    setActive(current => current === nearestIndex ? current : nearestIndex);
  };

  return (
    <div className="services-marquee-wrapper" role="region" aria-label="Browse services"
      onKeyDown={e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      }}>
      <div className="services-marquee-row" ref={viewport}
        onScroll={syncActiveFromScroll}
        onPointerEnter={e => { if (e.pointerType === 'mouse') hovered.current = true; }}
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag}
        onPointerCancel={stopDrag} onLostPointerCapture={stopDrag}
        onPointerLeave={e => { hovered.current = false; stopDrag(e); }}
        onWheel={e => {
          if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.deltaX === 0) return;
          e.preventDefault();
          pauseAutoplayBriefly();
          if (wheel.current.locked) return;
          wheel.current.delta += e.deltaX * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerWidth : 1);
          if (Math.abs(wheel.current.delta) >= 55) {
            step(wheel.current.delta > 0 ? 1 : -1);
            wheel.current.delta = 0;
            wheel.current.locked = true;
            wheel.current.timer = window.setTimeout(() => { wheel.current.locked = false; }, 520);
          }
        }}>
        <div className="services-marquee-group">
          {services.map((item, index) => (
            <ServiceFlowCard key={item.id} item={item} onSelect={() => goTo(index)} active={index === active} distance={Math.abs(relativeOffset(index))} offset={relativeOffset(index)} />
          ))}
        </div>
      </div>
      <div className="services-controls">
        <span className="services-live-index">{String(active + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}</span>
        <button type="button" aria-label="Previous service" onClick={() => step(-1)}><ArrowLeft size={18} /></button>
        <button type="button" aria-label="Next service" onClick={() => step(1)}><ArrowRight size={18} /></button>
      </div>
      <input
        className="services-progress"
        type="range"
        min="0"
        max={Math.max(0, services.length - 1)}
        step="1"
        value={active}
        aria-label="Scroll through services"
        aria-valuetext={`Service ${active + 1} of ${services.length}`}
        style={{ '--service-progress': `${services.length > 1 ? active / (services.length - 1) * 100 : 0}%` }}
        onChange={e => {
          const next = Number(e.target.value);
          if (window.matchMedia('(max-width: 768px)').matches) scrollToService(next);
          else setActive(next);
          pauseAutoplayBriefly();
        }}
      />
    </div>
  );
}

export default function ServicesSection({ services = [], serviceState, onSelectDetail }) {
  const [openMobileId, setOpenMobileId] = useState(null);

  useEffect(() => {
    if (services.length && !services.some(item => item.id === openMobileId)) setOpenMobileId(services[0].id);
  }, [services, openMobileId]);

  const handleSelect = (item) => {
    onSelectDetail?.(serviceDetail(item));
  };

  const toggleMobileAccordion = (id) => {
    setOpenMobileId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="service-three" id="services">
      <div className="container">
        <div className="sec-title services-editorial-header">
          <h2>
            Comprehensive <span className="text-glow-accent">Technology</span> Services
          </h2>
          <p className="sec-subtitle">
            From concept to deployment, we provide end-to-end solutions for your digital journey.
          </p>
        </div>
      </div>

      {services.length ? <ServicesCarousel services={services} onSelect={handleSelect} /> : <ContentMessage loading={serviceState.loading} error={serviceState.error} label="services" />}

      {/* Mobile fallback service list */}
      {services.length > 0 && <div className="container services-mobile-stack">
        {services.map((item) => {
          const isOpen = openMobileId === item.id;
          return (
            <div
              key={`mob-acc-${item.id}`}
              className={`service-mobile-accordion-item service-glass ${isOpen ? 'is-open' : ''}`}
            >
              <button
                type="button"
                className="service-title-row service-mobile-trigger"
                aria-expanded={isOpen}
                aria-controls={`service-panel-${item.id}`}
                onClick={() => toggleMobileAccordion(item.id)}
              >
                <ServiceHeading item={item} mobile />
                <span className="service-mobile-chevron">
                  <ChevronDown size={18} />
                </span>
              </button>

              <div className="service-mobile-panel" id={`service-panel-${item.id}`} aria-hidden={!isOpen}>
                <div className="service-mobile-panel-inner">
                  <p>
                    <strong className="service-tagline">{item.subtitle}</strong>
                    {item.description}
                  </p>

                  <div className="service-mobile-tags">
                    {(item.highlights || []).map((tag) => (
                      <span key={tag} className="service-mobile-tag-pill">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="service-card-link"
                    tabIndex={isOpen ? 0 : -1}
                    onClick={() => handleSelect(item)}
                  >
                    <span>View Details</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>}
    </section>
  );
}
