import React, { useLayoutEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Star, Quote } from 'lucide-react';
import { ContentMessage } from '../useCmsContent';

function TestimonialCard({ item, onSelect, duplicate }) {
  return (
    <div
      className="testimonial-flow-card card-3d"
      role="button"
      tabIndex={duplicate ? -1 : 0}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
    >
      <div className="testimonial-card-top">
        <div className="testimonial-rating">
          {[...Array(item.rating)].map((_, i) => (
            <Star key={i} size={15} fill="#f59e0b" color="#f59e0b" />
          ))}
        </div>
        <Quote className="quote-mark-icon" size={28} />
      </div>

      <p className="testimonial-quote-text">“{item.quote}”</p>

      <div className="author-profile">
        <div className="author-avatar">
          <img loading="lazy" decoding="async" draggable={false} src={item.avatar || `${import.meta.env.BASE_URL}Logo.svg`} alt={item.avatar ? item.author : ''} />
        </div>
        <div className="author-meta">
          <h3>{item.author}</h3>
          <p>{item.role}</p>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSection({ testimonials = [], testimonialState, onSelectDetail }) {
  const viewport = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const trackCopies = testimonials.length < 3 ? [-2, -1, 0, 1, 2] : [-1, 0, 1];
  const leadingCopies = testimonials.length < 3 ? 2 : 1;

  useLayoutEffect(() => {
    const row = viewport.current;
    if (!testimonials.length || !row?.firstElementChild?.firstElementChild) return;
    const track = row.firstElementChild;
    const wrapper = row.parentElement;
    const mobileOrTablet = window.matchMedia('(max-width: 1024px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let timer;
    let autoTimer;
    let hovered = false;

    const getBaseScroll = () => {
      const card = track.firstElementChild;
      if (mobileOrTablet.matches && card) {
        return width * leadingCopies - (row.clientWidth - card.offsetWidth) / 2;
      }
      return width * leadingCopies;
    };

    const advance = () => {
      if (!width || drag.current) return;
      const cardsPerStep = mobileOrTablet.matches ? 1 : 3;
      const stride = (width / testimonials.length) * cardsPerStep;
      row.scrollBy({
        left: stride,
        behavior: reducedMotion.matches ? 'instant' : 'smooth'
      });
    };

    const restartAutoSlide = () => {
      clearInterval(autoTimer);
      if (!hovered && !reducedMotion.matches) {
        autoTimer = setInterval(advance, 3000);
      }
    };
    const pauseOnHover = () => {
      hovered = true;
      clearInterval(autoTimer);
    };
    const resumeAfterHover = () => {
      hovered = false;
      restartAutoSlide();
    };

    // Leave two full copies to the left for native scrolling in either direction.
    const measure = () => {
      const next = track.offsetWidth;
      if (!next) return;
      const changed = next !== width;
      width = next;
      if (changed) {
        row.scrollLeft = getBaseScroll();
      }
      restartAutoSlide();
    };
    const settle = () => {
      if (!width || drag.current) return;
      const offset = row.scrollLeft - getBaseScroll();
      const cycles = Math.round(offset / width);
      if (cycles) row.scrollLeft -= cycles * width;
      row.classList.remove('is-scrolling');
    };
    const pause = () => {
      row.classList.add('is-scrolling');
      clearTimeout(timer);
      timer = setTimeout(settle, 500);
      restartAutoSlide();
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    resize.observe(row);
    mobileOrTablet.addEventListener('change', measure);
    reducedMotion.addEventListener('change', restartAutoSlide);
    wrapper?.addEventListener('mouseenter', pauseOnHover);
    wrapper?.addEventListener('mouseleave', resumeAfterHover);
    row.addEventListener('scroll', pause, { passive: true });
    row.addEventListener('pointerdown', restartAutoSlide, { passive: true });
    row.addEventListener('lostpointercapture', pause);
    return () => {
      clearTimeout(timer);
      clearInterval(autoTimer);
      resize.disconnect();
      mobileOrTablet.removeEventListener('change', measure);
      reducedMotion.removeEventListener('change', restartAutoSlide);
      wrapper?.removeEventListener('mouseenter', pauseOnHover);
      wrapper?.removeEventListener('mouseleave', resumeAfterHover);
      row.removeEventListener('scroll', pause);
      row.removeEventListener('pointerdown', restartAutoSlide);
      row.removeEventListener('lostpointercapture', pause);
    };
  }, [testimonials]);

  const step = direction => {
    const row = viewport.current;
    if (!testimonials.length || !row?.firstElementChild) return;
    const cardsPerStep = window.matchMedia('(max-width: 1024px)').matches ? 1 : 3;
    const stride = (row.firstElementChild.offsetWidth / testimonials.length) * cardsPerStep;
    row.scrollBy({
      left: direction * stride,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  };

  const startDrag = event => {
    dragged.current = false;
    if (event.pointerType === 'mouse' && event.button === 0) {
      drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft };
    }
  };
  const moveDrag = event => {
    if (!drag.current || !(event.buttons & 1)) return;
    const distance = event.clientX - drag.current.x;
    if (!dragged.current && Math.abs(distance) < 5) return;
    const row = event.currentTarget;
    if (!dragged.current) {
      dragged.current = true;
      row.setPointerCapture(event.pointerId);
      row.classList.add('is-dragging');
    }
    row.scrollLeft = drag.current.left - distance;
  };
  const stopDrag = event => {
    drag.current = null;
    event.currentTarget.classList.remove('is-dragging');
  };

  const openTestimonial = (item) => {
    onSelectDetail?.({
      badge: 'Verified Client Review',
      title: item.author,
      subtitle: item.role,
      description: `“${item.quote}”`,
      image: item.avatar,
      rating: item.rating
    });
  };

  return (
    <section className="testimonials-three" id="testimonials">
      <div className="section-ambient-glow testimonials-glow" aria-hidden="true" />

      <div className="container">
        <div className="sec-title text-center">
          <h2>
            What Our <span className="text-glow-accent">Clients Say</span>
          </h2>
          <p className="sec-subtitle">
            Hear from the people we've worked with and discover how our solutions have made a difference to their businesses.
          </p>
        </div>
      </div>

      {testimonials.length ? <div
        className="testimonials-marquee-wrapper"
        role="region"
        aria-label="Browse testimonials"
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        <div
          className="testimonials-marquee-row"
          ref={viewport}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onLostPointerCapture={stopDrag}
          onPointerLeave={stopDrag}
          onClickCapture={event => {
            if (dragged.current && event.detail) event.stopPropagation();
          }}
        >
          {trackCopies.map(copy => (
            <div className="testimonials-marquee-track" key={copy} aria-hidden={copy !== 0}>
              {testimonials.map(item => (
                <TestimonialCard key={item.id} item={item} onSelect={openTestimonial} duplicate={copy !== 0} />
              ))}
            </div>
          ))}
        </div>
        <div className="services-controls">
          <button type="button" aria-label="Previous testimonial" onClick={() => step(-1)}>
            <ArrowLeft size={20} />
          </button>
          <button type="button" aria-label="Next testimonial" onClick={() => step(1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div> : <ContentMessage loading={testimonialState.loading} error={testimonialState.error} label="testimonials" />}
    </section>
  );
}
