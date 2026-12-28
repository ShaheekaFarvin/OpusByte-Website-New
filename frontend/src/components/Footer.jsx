import React, { useEffect, useState } from 'react';
import { contactEmail } from '../contact';
import { ContentMessage } from '../useCmsContent';
import {
  ArrowUpRight,
  AlertCircle,
  Check,
  X,
  UserRound,
  MapPin,
  Phone,
  Mail
} from 'lucide-react';

export default function Footer({ services = [], serviceState }) {
  const inquiryTopics = services.map(service => service.title);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [submissionState, setSubmissionState] = useState('idle');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (inquiryTopics.length && !inquiryTopics.includes(selectedTopic)) setSelectedTopic(inquiryTopics[0]);
  }, [inquiryTopics.join('|'), selectedTopic]);

  useEffect(() => {
    if (submissionState !== 'success') return undefined;
    const timeoutId = window.setTimeout(() => {
      setNotice(null);
      setSubmissionState('idle');
    }, 3000);
    return () => window.clearTimeout(timeoutId);
  }, [submissionState]);

  const activeTopic = inquiryTopics.includes(selectedTopic) ? selectedTopic : inquiryTopics[0] || 'General inquiry';

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
      setSubmissionState('missing-key');
      setNotice({
        type: 'error',
        title: 'Form temporarily unavailable',
        message: 'Please email us directly while we restore the contact form.'
      });
      return;
    }

    setSubmissionState('sending');
    setNotice(null);
    const payload = Object.fromEntries(new FormData(form));
    payload.access_key = accessKey;
    payload.subject = `Proposal request: ${activeTopic}`;
    payload.from_name = 'OpusByte Website';

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      let result;
      try {
        result = await response.json();
      } catch {
        result = null;
      }
      if (!response.ok || !result?.success) {
        const errorType = response.status === 429 ? 'rate-limit' : response.status === 401 || response.status === 403 ? 'configuration' : 'service';
        throw Object.assign(new Error('Submission failed'), { errorType });
      }
      form.reset();
      setSubmissionState('success');
      setNotice({
        type: 'success',
        title: 'Proposal sent',
        message: 'Your message is on its way. We’ll be in touch soon.'
      });
    } catch (error) {
      setSubmissionState('error');
      const noticeDetails = error.name === 'AbortError'
        ? { title: 'Taking longer than expected', message: 'Please check your connection and try sending your proposal again.' }
        : error.errorType === 'rate-limit'
          ? { title: 'Please wait a moment', message: 'We received too many requests just now. Please try again shortly.' }
          : error.errorType === 'configuration'
            ? { title: 'Form temporarily unavailable', message: 'Please email us directly while we restore the contact form.' }
            : error.errorType === 'service'
              ? { title: 'We couldn’t send your proposal', message: 'Please try again in a moment. Your details are still here.' }
              : { title: 'Connection issue', message: 'We couldn’t reach the form service. Check your connection and try again.' };
      setNotice({ type: 'error', ...noticeDetails });
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  return (
    <footer className="footer-three" id="footer">
      <div className="container">
        <form className="footer-quote-box" onSubmit={handleSubmit} aria-labelledby="proposal-title">
          <input type="checkbox" name="botcheck" style={{ display: 'none' }} tabIndex="-1" autoComplete="off" aria-hidden="true" />
          <div className="quote-box-text">
            <h2 id="proposal-title">Let&apos;s build something <span>extraordinary.</span></h2>
            <p>Tell us what you have in mind so we can tailor a proposal to your goals.</p>
            <fieldset className="quote-topics">
              <legend>Project focus</legend>
              <div className="quote-topic-chips">
                {inquiryTopics.length ? inquiryTopics.map((topic) => (
                  <label key={topic} className="topic-chip">
                    <input
                      type="radio"
                      name="focus"
                      value={topic}
                      checked={selectedTopic === topic}
                      onChange={() => setSelectedTopic(topic)}
                    />
                    <span>{topic}<Check size={15} aria-hidden="true" /></span>
                  </label>
                )) : <ContentMessage loading={serviceState.loading} error={serviceState.error} label="service topics" />}
              </div>
            </fieldset>
          </div>

          <div className="quote-form-panel">
            <div className="quote-focus-summary">
              <span id="proposal-focus-label">Project focus</span>
              <output aria-labelledby="proposal-focus-label">
                <Check size={15} aria-hidden="true" />
                {activeTopic}
              </output>
            </div>
            <div className="quote-contact-row">
              <label className="quote-field">
                <span>Full name <b aria-hidden="true">*</b></span>
                <span className="quote-control">
                  <UserRound size={17} aria-hidden="true" />
                  <input name="fullName" autoComplete="name" placeholder="Your name" maxLength={120} required />
                </span>
              </label>
              <label className="quote-field">
                <span>Email address <b aria-hidden="true">*</b></span>
                <span className="quote-control">
                  <Mail size={17} aria-hidden="true" />
                  <input type="email" name="email" autoComplete="email" placeholder="you@company.com" maxLength={254} required />
                </span>
              </label>
            </div>
            <label className="quote-field">
              <span>Project details <b aria-hidden="true">*</b></span>
              <textarea
                name="message"
                maxLength={5000}
                rows={5}
                placeholder="What would you like to build? Share your goals, timeline or any questions."
                required
              />
            </label>
            <div className="quote-actions">
              <button type="submit" className="thm-btn quote-submit-btn" aria-describedby="proposal-note" disabled={submissionState === 'sending'}>
                {submissionState === 'sending' ? 'Sending…' : 'Get a proposal'} <ArrowUpRight size={19} aria-hidden="true" />
              </button>
              {notice && (
                <div className={`contact-notice contact-notice-${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'} aria-live={notice.type === 'error' ? 'assertive' : 'polite'}>
                  <span className="contact-notice-icon" aria-hidden="true">
                    {notice.type === 'success' ? <Check size={22} strokeWidth={2.8} /> : <AlertCircle size={22} />}
                  </span>
                  <span className="contact-notice-copy">
                    <strong>{notice.title}</strong>
                    <span>{notice.message}</span>
                  </span>
                  <button type="button" className="contact-notice-close" aria-label="Dismiss message" onClick={() => {
                    setNotice(null);
                    if (submissionState !== 'sending') setSubmissionState('idle');
                  }}><X size={18} /></button>
                </div>
              )}
              <p id="proposal-note">We’ll reply to the email address you provide.</p>
            </div>
          </div>
        </form>

        {/* 4-Column Main Footer Grid */}
        <div className="footer-main-grid">
          {/* Col 1: Brand & Mission */}
          <div className="footer-widget footer-brand-col">
            <a href="#" className="header-logo footer-logo">
              <img src={`${import.meta.env.BASE_URL}Logo.svg`} alt="OpusByte Logo" className="header-logo-img" />
              <span>OpusByte</span>
            </a>
            <p className="footer-about-text">
              We combine software engineering excellence, cloud technologies, and artificial intelligence to deliver innovative solutions that drive growth, efficiency, and long-term success.
            </p>
          </div>

          {/* Col 2: Core Services */}
          <div className="footer-widget">
            <h3 className="widget-title">Core Services</h3>
            <ul className="footer-links-list">
              {services.slice(0, 3).map(({ id, title }) => (
                <li key={id}><a href="#services">{title}</a></li>
              ))}
            </ul>
          </div>

          {/* Col 3: AI & Cloud */}
          <div className="footer-widget">
            <h3 className="widget-title">AI &amp; Cloud</h3>
            <ul className="footer-links-list">
              {services.slice(3).map(({ id, title }) => (
                <li key={id}><a href="#services">{title}</a></li>
              ))}
              
            </ul>
          </div>

          {/* Col 4: Contact Info */}
          <div className="footer-widget">
            <h3 className="widget-title">Contact OpusByte</h3>
            <ul className="footer-contact-info">
              <li>
                <span className="contact-icon-chip"><MapPin size={15} /></span>
                <span>11 Kathiyar Road, Eravur</span>
              </li>
              <li>
                <span className="contact-icon-chip"><Phone size={15} /></span>
                <div className="footer-phone-list">
                  <a href="tel:+94752958134">+94 75 295 8134</a>
                  
                </div>
              </li>
              <li>
                <span className="contact-icon-chip"><Mail size={15} /></span>
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="footer-bottom-bar">
          <div className="footer-bottom-left">
            <p>
              © 2027 <strong>OpusByte</strong>. Driven by innovation, guided by quality.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
