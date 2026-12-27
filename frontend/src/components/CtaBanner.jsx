import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import './CtaBanner.css';

export default function CtaBanner() {
  return (
    <section className="cta-section" aria-labelledby="consultation-title">
      <div className="cta-banner">
        <div className="cta-content">
          <p className="cta-eyebrow">Driven by Innovation &amp; Guided by Quality</p>
          <h2 id="consultation-title">
            <span className="cta-title-first">Ready to Transform Your Ideas Into</span>
            <span className="cta-title-second"><span className="cta-emphasis">Impactful</span>{' '}Digital Products?</span>
          </h2>
          <p className="cta-intro">Let&apos;s build, innovate and grow together with cutting-edge technology.</p>
          <a href="#footer" className="cta-button">
            Schedule a Consultation <ArrowUpRight size={20} aria-hidden="true" />
          </a>
        </div>
        <img
          className="cta-devices"
          src="https://res.cloudinary.com/n2pzpij8/image/upload/v1798357623/Futuristic_Green_Dashboard_Device_Mockup.png"
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
    </section>
  );
}
