import React from 'react';
import {
  ReactIcon,
  TypeScriptIcon,
  PythonIcon,
  NodeJsIcon,
  FlutterIcon,
  PostgresIcon,
  SwiftIcon,
  GoIcon,
  AwsIcon,
  AzureIcon,
  GcpIcon,
  KubernetesIcon,
  OpenAiIcon,
  PyTorchIcon,
  TerraformIcon,
  RedisIcon
} from './TechBrandIcons';

const allTechnologies = [
  { name: 'React & Next.js', category: 'Frontend Framework', icon: ReactIcon },
  { name: 'TypeScript', category: 'Typed Core Language', icon: TypeScriptIcon },
  { name: 'Python & FastAPI', category: 'Backend & AI Systems', icon: PythonIcon },
  { name: 'Node.js & Express', category: 'Server Architecture', icon: NodeJsIcon },
  { name: 'Flutter & React Native', category: 'Cross-Platform Mobile', icon: FlutterIcon },
  { name: 'PostgreSQL & MongoDB', category: 'Relational & NoSQL', icon: PostgresIcon },
  { name: 'Swift & Kotlin', category: 'Native Mobile Engineering', icon: SwiftIcon },
  { name: 'Go & Microservices', category: 'High-Concurrency Systems', icon: GoIcon },
  { name: 'Amazon Web Services (AWS)', category: 'Cloud Infrastructure', icon: AwsIcon },
  { name: 'Microsoft Azure', category: 'Enterprise Cloud', icon: AzureIcon },
  { name: 'Google Cloud Platform (GCP)', category: 'Cloud & AI Platform', icon: GcpIcon },
  { name: 'Kubernetes & Docker', category: 'Container Orchestration', icon: KubernetesIcon },
  { name: 'Artificial Intelligence & OpenAI', category: 'Intelligent Automation', icon: OpenAiIcon },
  { name: 'PyTorch & TensorFlow', category: 'Machine Learning Models', icon: PyTorchIcon },
  { name: 'Terraform & CI/CD Pipelines', category: 'Infrastructure as Code', icon: TerraformIcon },
  { name: 'Redis & Apache Kafka', category: 'Caching & Event Streaming', icon: RedisIcon }
];

const domainHighlights = [
  { label: 'Cloud Transformation', desc: 'Secure online access and backups from anywhere', icon: AzureIcon },
  { label: 'AI & Machine Learning', desc: 'Automated replies, reminders, and daily reports', icon: OpenAiIcon },
  { label: 'Modern Web & Mobile', desc: 'Fast websites and apps for phones, tablets, and PCs', icon: ReactIcon },
  { label: 'Enterprise Systems', desc: 'Reliable multi-branch systems built for heavy use', icon: KubernetesIcon }
];

const technologyColumns = [
  allTechnologies.filter((_, index) => index % 2 === 0),
  allTechnologies.filter((_, index) => index % 2 === 1)
];

function recenterTechColumn(event) {
  const column = event.currentTarget;
  const cycleHeight = column.querySelector('.tech-motion-group')?.offsetHeight;
  if (!cycleHeight) return;

  if (column.scrollTop < cycleHeight * 0.5) column.scrollTop += cycleHeight;
  else if (column.scrollTop > cycleHeight * 1.5) column.scrollTop -= cycleHeight;
}

export default function BrandMarquee() {
  return (
    <section className="technologies-section" id="technologies">
      <div className="container">
        {/* Section Title */}
        <div className="sec-title text-center" style={{ marginBottom: '28px' }}>
          <h2>
            Our <span className="text-glow-accent">Technology Stack</span> &amp; Ecosystem
          </h2>
          <p className="sec-subtitle">
             We bring together trusted technologies and modern tools to create powerful digital solutions for your business
          </p>
        </div>

        <div className="tech-ecosystem-layout">
          <div className="tech-static-panel">
            <div className="tech-panel-heading">
              <span className="tech-panel-kicker">Our capabilities</span>
              <h3>Built on a strong foundation</h3>
              <p>Core platforms and disciplines that shape every solution.</p>
            </div>
            <div className="tech-highlights-grid">
              {domainHighlights.map((dh) => {
                const Icon = dh.icon;
                return (
                  <div key={dh.label} className="tech-highlight-pill">
                    <div className="tech-highlight-icon">
                      <Icon />
                    </div>
                    <div>
                      <strong>{dh.label}</strong>
                      <p>{dh.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tech-motion-panel">
            <div className="tech-panel-heading tech-motion-heading">
              <span className="tech-panel-kicker">Tools we trust</span>
              <h3>Our Technologies</h3>
              <p>The tools we use to bring ideas to life.</p>
            </div>
            <div className="tech-marquee-wrapper" role="region" aria-label="Moving technology stack">
              {technologyColumns.map((technologies, columnIndex) => (
                <div
                  className={`tech-motion-column${columnIndex === 1 ? ' moves-down' : ''}`}
                  key={columnIndex}
                  role="group"
                  aria-label={columnIndex === 0 ? 'Upward moving technologies' : 'Downward moving technologies'}
                  tabIndex={0}
                  onScroll={recenterTechColumn}
                >
                  <div className="tech-motion-track">
                    {[0, 1, 2].map((copy) => (
                      <div className="tech-motion-group" key={copy} aria-hidden={copy !== 1}>
                        {technologies.map((technology) => {
                          const Icon = technology.icon;
                          return (
                            <div key={technology.name} className="tech-card-item">
                              <div className="tech-icon-box"><Icon /></div>
                              <div className="tech-info">
                                <span className="tech-name">{technology.name}</span>
                                <span className="tech-category">{technology.category}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
