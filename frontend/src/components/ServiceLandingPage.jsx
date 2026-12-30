import React from 'react';
import Header from './Header';
import { ArrowUpRight, Check } from 'lucide-react';
import './ServiceLandingPage.css';

export const servicePages = {
  '/services/software-development': {
    slug: 'software-development', title: 'Custom Software Development in Sri Lanka | OpusByte',
    heading: 'Custom Software Development in Sri Lanka', keyword: 'software development company in Sri Lanka',
    description: 'OpusByte is a software development company in Sri Lanka building secure, scalable business software, custom platforms and integrations around your goals.',
    intro: 'Turn complex workflows into dependable digital products. As a software development company in Sri Lanka, OpusByte plans, builds and supports custom software around the way your business works.',
    build: ['Custom business platforms and portals', 'Enterprise applications and workflow automation', 'ERP, CRM and inventory systems', 'APIs, integrations and modernisation of legacy software'],
    process: ['Discover your users, goals and constraints', 'Shape requirements, architecture and a delivery roadmap', 'Build in clear, reviewable iterations', 'Launch, measure and improve with ongoing support'],
    capabilities: ['Web and backend application engineering', 'Cloud-ready architecture and API design', 'Database design, security and performance', 'Quality assurance, deployment and maintenance'],
    faqs: [['What does custom software development include?', 'It can cover discovery, solution design, application development, integrations, testing, deployment and ongoing improvements, based on your needs.'], ['Can you modernise an existing system?', 'Yes. We can assess an existing application, identify practical improvements and plan a staged modernisation or integration.']]
  },
  '/services/mobile-app-development': {
    slug: 'mobile-app-development', title: 'Mobile App Development in Sri Lanka | OpusByte',
    heading: 'Mobile App Development in Sri Lanka', keyword: 'mobile app development Sri Lanka',
    description: 'Plan and launch useful iOS and Android products with OpusByte, a Sri Lankan mobile app team focused on intuitive experiences, quality and growth.',
    intro: 'Create a mobile experience customers want to return to. OpusByte delivers mobile app development in Sri Lanka, from product planning and UX through engineering, release and ongoing care.',
    build: ['Customer-facing iOS and Android apps', 'Business and field-team applications', 'Booking, commerce and service apps', 'Mobile products connected to your existing systems'],
    process: ['Clarify audiences, outcomes and product scope', 'Map user journeys and prototype the experience', 'Develop, integrate and test across devices', 'Prepare store releases and plan product improvements'],
    capabilities: ['Cross-platform and native app delivery', 'Mobile UX, accessibility and design systems', 'Secure APIs, notifications and payments', 'Device testing, analytics and release support'],
    faqs: [['Do you build for both iOS and Android?', 'Yes. We recommend a native or cross-platform approach after understanding your product, audience and delivery goals.'], ['Can you maintain an app after launch?', 'Yes. We can help monitor quality, address issues and deliver improvements as user needs evolve.']]
  },
  '/services/cloud-solutions': {
    slug: 'cloud-solutions', title: 'Cloud-Based Solutions in Sri Lanka | OpusByte',
    heading: 'Cloud-Based Solutions in Sri Lanka', keyword: 'cloud solutions provider Sri Lanka',
    description: 'Work with a cloud solutions provider in Sri Lanka to modernise infrastructure, improve resilience and run secure, scalable cloud applications.',
    intro: 'Make your infrastructure more resilient, manageable and ready to grow. OpusByte provides cloud solutions in Sri Lanka that align platforms, applications and operations with your business priorities.',
    build: ['Cloud migration and application modernisation', 'Scalable hosting for websites and applications', 'Backup, recovery and continuity foundations', 'Cloud architecture for new digital products'],
    process: ['Review workloads, risks and business requirements', 'Design a secure, cost-aware cloud architecture', 'Migrate or build in controlled stages', 'Monitor, optimise and support your environment'],
    capabilities: ['Cloud infrastructure and deployment automation', 'Identity, access and security foundations', 'Observability, backups and recovery planning', 'Performance and cost optimisation'],
    faqs: [['Can you migrate our existing applications to the cloud?', 'Yes. We assess application dependencies and plan a suitable migration path, including staged moves where that reduces disruption.'], ['Do you support cloud systems after launch?', 'Yes. Support can include monitoring, maintenance, security improvements and ongoing performance optimisation.']]
  },
  '/services/ai-integrations': {
    slug: 'ai-integrations', title: 'AI Integration Services in Sri Lanka | OpusByte',
    heading: 'AI Integration Services in Sri Lanka', keyword: 'AI integration services Sri Lanka',
    description: 'Bring practical AI into your products and workflows with OpusByte, delivering responsible AI integrations in Sri Lanka around real business needs.',
    intro: 'Apply AI where it can make a useful difference. OpusByte offers AI integration services in Sri Lanka to connect capable models with your applications, data and business workflows.',
    build: ['AI assistants and conversational interfaces', 'Document search and knowledge experiences', 'Workflow automation and intelligent classification', 'AI features integrated into existing products'],
    process: ['Identify a clear use case and success measures', 'Review data, privacy and integration requirements', 'Prototype, evaluate and refine the solution', 'Deploy with monitoring and human oversight'],
    capabilities: ['Model and API integration', 'Retrieval and knowledge workflows', 'Secure application and data connections', 'Evaluation, guardrails and operational monitoring'],
    faqs: [['Where should a business start with AI?', 'Start with a specific, measurable workflow or customer need. We can help assess feasibility, data readiness and an appropriate first implementation.'], ['Can AI connect to our current software?', 'Often yes. Integration options depend on your systems, available APIs and data access controls, which we review during discovery.']]
  },
  '/services/web-design-development': {
    slug: 'web-design-development', title: 'Web Design & Website Development in Sri Lanka | OpusByte',
    heading: 'Web Design & Website Development in Sri Lanka', keyword: 'web design and development Sri Lanka',
    description: 'Get thoughtful web design and development in Sri Lanka with OpusByte, creating responsive, accessible websites built for customers and growth.',
    intro: 'Give your organisation a clear, effective place to meet customers online. OpusByte combines web design and development in Sri Lanka to create responsive websites that support your brand and business goals.',
    build: ['Business and corporate websites', 'Campaign and landing pages', 'Content-managed websites and portals', 'E-commerce and customer web experiences'],
    process: ['Understand your audience, brand and objectives', 'Plan content, structure and visual direction', 'Design and develop responsive page experiences', 'Review, launch and improve site performance'],
    capabilities: ['UX and interface design', 'Responsive frontend development', 'Content management and integrations', 'Technical SEO, accessibility and performance'],
    faqs: [['Will the website work on mobile devices?', 'Yes. Responsive layouts are part of the design and development process, with testing across common screen sizes.'], ['Can our team update website content?', 'We can build a content-managed experience so your team can update agreed page content without changing the underlying code.']]
  }
};

const allServiceLinks = Object.entries(servicePages);

export default function ServiceLandingPage({ service }) {
  return <div className="page-wrapper service-landing"><Header />
    <main>
      <section className="service-landing-hero">
        <div className="container service-landing-inner">
          <p className="service-eyebrow">OpusByte services · Sri Lanka</p>
          <h1>{service.heading}</h1>
          <p className="service-landing-lead">{service.intro}</p>
          <a className="thm-btn" href="/contact">Discuss your project <ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>
      </section>
      <div className="container service-content">
        <section className="service-content-section"><h2>What We Build</h2><p>We tailor each engagement to your users, operations and goals, with a practical scope designed to deliver lasting value.</p><ul className="service-feature-grid">{service.build.map(item => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}</ul></section>
        <section className="service-content-section"><h2>Our Process</h2><ol className="service-process-list">{service.process.map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, '0')}</span><p>{item}</p></li>)}</ol></section>
        <section className="service-content-section"><h2>Capabilities &amp; Tech Stack</h2><p>We choose a dependable, maintainable technology mix to suit the product and your team.</p><ul className="service-feature-grid">{service.capabilities.map(item => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}</ul></section>
        <section className="service-content-section service-faq"><h2>FAQ</h2>{service.faqs.map(([question, answer]) => <article key={question}><h3>{question}</h3><p>{answer}</p></article>)}</section>
        <section className="service-page-cta"><div><h2>Ready to move your project forward?</h2><p>Talk with our team about your goals, scope and next steps.</p></div><a className="thm-btn" href="/contact">Contact OpusByte <ArrowUpRight size={18} aria-hidden="true" /></a></section>
        <nav className="related-services" aria-label="Other OpusByte services"><h2>Explore our services</h2><ul>{allServiceLinks.map(([path, item]) => <li key={path}><a href={path}>{item.heading}<ArrowUpRight size={16} aria-hidden="true" /></a></li>)}</ul></nav>
      </div>
    </main>
  </div>;
}
