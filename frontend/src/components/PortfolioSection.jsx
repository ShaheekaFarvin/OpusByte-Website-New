import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ContentMessage, safeExternalLink } from '../useCmsContent';

const networkPoints = [[4,94],[24,45],[43,108],[62,25],[79,76],[95,142],[118,44],[130,103],[151,23],[166,67],[179,126],[198,45],[213,95],[230,30],[247,70],[264,119],[282,38],[298,88],[319,25],[339,67],[355,119],[31,169],[76,188],[124,166],[173,193],[221,174],[271,187],[325,166],[49,229],[99,244],[151,222],[202,246],[253,225],[303,243],[347,218],[91,126],[146,112],[235,130],[286,145],[18,211],[340,199]];
const networkEdges = (() => {
  const edges = new Set();
  networkPoints.forEach((point, i) => {
    networkPoints.map((other, j) => ({j, d: Math.hypot(point[0] - other[0], point[1] - other[1])}))
      .filter(({j}) => j !== i).sort((a,b) => a.d - b.d).slice(0, 2)
      .forEach(({j}) => edges.add(`${Math.min(i,j)}-${Math.max(i,j)}`));
    [ (i * 11 + 13) % networkPoints.length, (i * 19 + 7) % networkPoints.length ].forEach(j => {
      if (j !== i && Math.hypot(point[0] - networkPoints[j][0], point[1] - networkPoints[j][1]) < 170) edges.add(`${Math.min(i,j)}-${Math.max(i,j)}`);
    });
  });
  return [...edges].map(edge => edge.split('-').map(Number));
})();

function NetworkCorner({ side }) {
  return <svg className={`portfolio-network-corner portfolio-network-${side}`} viewBox="0 0 360 260" preserveAspectRatio="none" aria-hidden="true">
    <g className="portfolio-network-lines">{networkEdges.map(([a,b], i) => <line key={i} x1={networkPoints[a][0]} y1={networkPoints[a][1]} x2={networkPoints[b][0]} y2={networkPoints[b][1]} />)}</g>
    <g className="portfolio-network-dots">{networkPoints.map(([x,y], i) => <circle key={i} cx={x} cy={y} r={i % 8 === 0 ? 3.5 : i % 3 === 0 ? 2.6 : 1.8} style={{'--delay': `${i * .19}s`}} />)}</g>
  </svg>;
}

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
      <NetworkCorner side="left" />
      <NetworkCorner side="right" />
      <div className="container">
        <div className="sec-title text-center" style={{ marginBottom: '26px' }}>
          <h2>Our Impactful <span className="text-glow-accent">Digital Works</span></h2>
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
