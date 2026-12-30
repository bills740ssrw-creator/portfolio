import { asset } from '../lib/assets';
import { labProjects, moreWork, projects } from '../data/projects';
import { ArrowUpRight } from './Icons';
import Reveal from './Reveal';

export default function Work() {
  return (
    <section id="work" className="work section" aria-labelledby="work-title">
      <div className="wrap">
        <Reveal className="work__head">
          <p className="eyebrow"><span className="eyebrow__num">01</span> Selected work</p>
          <div className="work__head-row">
            <h2 id="work-title" className="section-title">Six things<br />I&apos;m proud of.</h2>
            <p className="section-note">All live. Tap any image to open the real thing.</p>
          </div>
        </Reveal>

        <div className="work__grid">
          {projects.map((project, index) => (
            <Reveal as="article" key={project.id} className="work-item" delay={(index % 2) * 90}>
              <a
                className="work-media"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.title} live (opens in a new tab)`}
              >
                <img
                  src={asset(project.image)}
                  alt={project.alt}
                  width="1440"
                  height="900"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable="false"
                />
                <span className="work-open">Open live <ArrowUpRight size={15} /></span>
              </a>

              <div className="work-meta">
                <span className="work-index">{String(index + 1).padStart(2, '0')}</span>
                <span>{project.category}</span>
              </div>

              <h3 className="work-title">
                <a href={project.url} target="_blank" rel="noopener noreferrer">
                  {project.title}
                  <ArrowUpRight size={20} />
                </a>
              </h3>
              <p className="work-line">{project.line}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="more">
          <div className="more__head">
            <p className="eyebrow">More live work</p>
            <h3 className="more__title">Also out in the wild.</h3>
          </div>
          <ul className="more__list">
            {moreWork.map((item, index) => (
              <li key={item.name}>
                <a className="more__row" href={item.url} target="_blank" rel="noopener noreferrer">
                  <span className="more__num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="more__name">{item.name}</span>
                  <span className="more__cat">{item.category}</span>
                  <span className="more__arrow" aria-hidden="true"><ArrowUpRight size={20} /></span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="lab">
          <span className="lab__label">Also built, not yet online</span>
          <ul className="lab__list">
            {labProjects.map((name) => <li key={name}>{name}</li>)}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
