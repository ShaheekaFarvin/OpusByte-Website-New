import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ContentMessage, safeExternalLink } from '../useCmsContent';

export default function PortfolioSection({ projects = [], projectState, onSelectDetail }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const categories = useMemo(() => ['All', ...new Set(projects.map(project => project.category).filter(Boolean))], [projects]);
  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter(project => project.category === activeFilter);

  const openProject = project => {
    onSelectDetail?.({
      badge: project.category,
      title: project.title,
      description: project.description,
      image: project.image?.url || project.image,
      highlights: [...(project.highlights || []), ...(project.technologies || [])],
      gallery: project.gallery || [],
      projectUrl: safeExternalLink(project.projectUrl)
    });
  };

  return (
    <section className="project-two" id="portfolio">
      <div className="container">
        <div className="sec-title text-center" style={{ marginBottom: '26px' }}>
          <h2>Our Impactful <span className="text-glow-accent">Digital Solutions</span></h2>
          <p className="sec-subtitle">
            Explore how we&apos;ve helped businesses solve real challenges through custom software, AI, automation, and cloud solutions.
          </p>
        </div>

        {projects.length > 0 && <div className="portfolio-filters portfolio-filters-centered">
          {categories.map(category => (
            <button key={category} type="button" className={`filter-pill ${activeFilter === category ? 'active' : ''}`} onClick={() => setActiveFilter(category)}>
              {category}
            </button>
          ))}
        </div>}

        {projects.length === 0 ? <ContentMessage loading={projectState.loading} error={projectState.error} label="projects" /> : <div className="portfolio-grid">
          {filteredProjects.map(project => (
            <div key={project.id} className="project-card" role="button" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => openProject(project)} onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openProject(project); }
            }}>
              <div className="project-img-box">
                {project.image?.url || project.image ? <img loading="lazy" decoding="async" src={project.image?.url || project.image} alt={project.title} /> : <div className="project-image-placeholder" aria-hidden="true" />}
                <div className="project-card-overlay"><div className="overlay-content"><span className="category">{project.category}</span><h3>{project.title}</h3></div></div>
              </div>
              <div className="project-card-body"><div><div className="cat">{project.category}</div><h3>{project.title}</h3></div>
                <button type="button" className="project-action-btn" aria-label={`View ${project.title}`} onClick={event => { event.stopPropagation(); openProject(project); }}><ArrowUpRight size={20} /></button>
              </div>
            </div>
          ))}
        </div>}
      </div>
    </section>
  );
}
