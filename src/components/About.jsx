import { services } from '../data/projects';
import { ArrowRight, Spark } from './Icons';
import Reveal from './Reveal';

export default function About() {
  return (
    <section id="about" className="about section" aria-labelledby="about-title">
      <div className="wrap about__inner">
        <Reveal className="about__lead">
          <p className="eyebrow"><span className="eyebrow__num">03</span> About</p>
          <h2 id="about-title" className="section-title">One developer.<br /><em>Zero handoffs.</em></h2>
          <p className="about__text">
            I&apos;m Deepanshu. I design, build and ship every project myself from Rewari, India.
            No account managers, no handoffs, no surprises.
          </p>
          <a className="text-link" href="#contact">
            Tell me what you need <ArrowRight size={16} />
          </a>
        </Reveal>

        <ul className="services">
          {services.map((service, index) => (
            <Reveal as="li" key={service.number} className="service" delay={index * 80}>
              <span className="service__num">{service.number}</span>
              <div className="service__body">
                <h3 className="service__title">{service.title}</h3>
                <p className="service__line">{service.line}</p>
              </div>
              <span className="service__mark" aria-hidden="true"><Spark size={14} /></span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
