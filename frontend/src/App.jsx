import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import VideoModal from './components/VideoModal';
import DetailModal from './components/DetailModal';
import HeroBanner from './components/HeroBanner';
import ServicesSection from './components/ServicesSection';
import AboutSection from './components/AboutSection';
import BrandMarquee from './components/BrandMarquee';
import PortfolioSection from './components/PortfolioSection';
import CtaBanner from './components/CtaBanner';
import TeamSection from './components/TeamSection';
import WorkingProcessSection from './components/WorkingProcessSection';
import TestimonialsSection from './components/TestimonialsSection';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import usePageMotion from './usePageMotion';
import { useCmsContent } from './useCmsContent';
import ServiceLandingPage, { servicePages } from './components/ServiceLandingPage';

export default function App() {
  const servicePage = servicePages[window.location.pathname.replace(/\/+$/, '')];
  if (servicePage) return <ServiceLandingPage service={servicePage} />;

  usePageMotion();
  const heroState = useCmsContent('hero');
  const serviceState = useCmsContent('services');
  const projectState = useCmsContent('projects');
  const teamState = useCmsContent('team');
  const testimonialState = useCmsContent('testimonials');
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const hero = useMemo(() => heroState.data?.[0]?.data || null, [heroState.data]);
  const services = useMemo(() => (serviceState.data || []).map((item, index) => ({
    ...item.data,
    id: item._id,
    num: String(index + 1).padStart(2, '0'),
    image: item.data.image?.url || null
  })), [serviceState.data]);
  const projects = useMemo(() => (projectState.data || []).map(item => ({
    ...item.data,
    id: item._id,
    image: item.data.image?.url || null,
    gallery: (item.data.gallery || []).map(image => image.url).filter(Boolean)
  })), [projectState.data]);
  const team = useMemo(() => (teamState.data || []).map(item => ({
    ...item.data,
    id: item._id,
    image: item.data.image?.url || null
  })), [teamState.data]);
  const testimonials = useMemo(() => (testimonialState.data || []).map(item => ({
    ...item.data,
    id: item._id,
    author: item.data.clientName,
    quote: item.data.review,
    role: [item.data.designation, item.data.company].filter(Boolean).join(', '),
    avatar: item.data.image?.url || null
  })), [testimonialState.data]);
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  // The public site uses section routes on a single page. Keep the document URL
  // signals aligned with the clean route selected by the visitor.
  useEffect(() => {
    const routeTitles = {
      '/': 'OpusByte | Software, Mobile, Cloud, AI & Web Development',
      '/home': 'OpusByte | Software, Mobile, Cloud, AI & Web Development',
      '/about': 'About OpusByte | Sri Lankan IT Company',
      '/services': 'IT Services in Sri Lanka | OpusByte',
      '/our-works': 'Our Work | OpusByte',
      '/meet-the-team': 'Meet the OpusByte Team',
      '/our-clients': 'OpusByte Client Reviews',
      '/methodology': 'Our Delivery Methodology | OpusByte',
      '/contact': 'Contact OpusByte | Sri Lanka'
    };
    const syncRouteMetadata = () => {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const canonical = `https://opusbyte.lk${path === '/home' ? '/' : path}`;
      const title = routeTitles[path] || routeTitles['/'];
      document.title = title;
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonical;
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical);
    };
    syncRouteMetadata();
    window.addEventListener('popstate', syncRouteMetadata);
    document.addEventListener('click', syncRouteMetadata);
    return () => {
      window.removeEventListener('popstate', syncRouteMetadata);
      document.removeEventListener('click', syncRouteMetadata);
    };
  }, []);

  // Scroll-reveal section & card entrance animations
  useEffect(() => {
    const targets = document.querySelectorAll(
      'main > section:not(#hero, #process), footer, .sec-title, .project-card, .team-card, .footer-quote-box'
    );

    targets.forEach((el, index) => {
      el.classList.add('scroll-reveal');
      el.style.setProperty('--reveal-delay', `${(index % 3) * 65}ms`);
    });

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [heroState.data, serviceState.data, projectState.data, teamState.data, testimonialState.data]);

  return (
    <div className="page-wrapper">
      {/* Header Navigation */}
      <Header />

      {/* Main Content */}
      <main>
        <HeroBanner hero={hero} heroState={heroState} services={services} onOpenVideo={() => setVideoModalOpen(true)} onSelectDetail={setSelectedDetail} />
        <AboutSection />
        <ServicesSection services={services} serviceState={serviceState} onSelectDetail={setSelectedDetail} />
        <BrandMarquee />
        <PortfolioSection projects={projects} projectState={projectState} onSelectDetail={setSelectedDetail} />
        <CtaBanner />
        <TeamSection members={team} teamState={teamState} />
        <WorkingProcessSection />
        <TestimonialsSection testimonials={testimonials} testimonialState={testimonialState} onSelectDetail={setSelectedDetail} />
      </main>

      {/* Redesigned Footer */}
      <Footer services={services} serviceState={serviceState} />

      {/* Interactive Overlays & Modals */}
      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />
      <DetailModal
        item={selectedDetail}
        onClose={() => setSelectedDetail(null)}
      />
      <BackToTop />
    </div>
  );
}
