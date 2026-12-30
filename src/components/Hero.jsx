import { useRef, useState } from 'react';
import HeroScene from './HeroScene';
import { ArrowLeft, ArrowRight, ArrowUpRight } from './Icons';

export default function Hero({ projects }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sceneRef = useRef(null);
  const active = projects[activeIndex] ?? projects[0];
  const total = String(projects.length).padStart(2, '0');

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__inner wrap">
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow hero-rise">
            <span className="status-dot" aria-hidden="true" />
            Independent developer · Rewari, India
          </p>

          <h1 id="hero-title" className="hero__title">
            <span className="hero__line"><span>Websites</span></span>
            <span className="hero__line hero__line--delay"><span>that <em>move.</em></span></span>
          </h1>

          <p className="hero__lede hero-rise hero-rise--2">
            I build fast sites, online stores and 3D experiences that people remember.
          </p>

          <div className="hero__actions hero-rise hero-rise--3">
            <a className="btn btn--ink" href="#work">
              See the work <ArrowRight size={17} />
            </a>
            <a className="btn btn--ghost" href="#contact">
              Start a project <ArrowUpRight size={16} />
            </a>
          </div>
        </div>

        <div className="hero__visual hero-rise hero-rise--visual">
          <HeroScene ref={sceneRef} items={projects} onActiveChange={setActiveIndex} />
          <div className="scene__bottom">
            <div className="scene__caption" aria-live="polite">
              <a
                key={active.id}
                className="scene__caption-link"
                href={active.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="scene__caption-title">{active.title}</span>
                <ArrowUpRight size={15} />
              </a>
              <span className="scene__caption-cat">{active.category}</span>
            </div>
            <div className="scene__controls">
              <button
                type="button"
                className="scene__btn"
                aria-label="Previous project"
                onClick={() => sceneRef.current?.prev()}
              >
                <ArrowLeft size={17} />
              </button>
              <span className="scene__count" aria-hidden="true">
                {String(activeIndex + 1).padStart(2, '0')} <span>/ {total}</span>
              </span>
              <button
                type="button"
                className="scene__btn"
                aria-label="Next project"
                onClick={() => sceneRef.current?.next()}
              >
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
