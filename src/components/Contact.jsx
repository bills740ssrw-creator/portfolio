import { contact } from '../data/projects';
import { ArrowUpRight, Spark } from './Icons';
import Reveal from './Reveal';

export default function Contact() {
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent('Project inquiry')}`;

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact__spark" aria-hidden="true">
        <Spark size={420} />
      </div>
      <div className="wrap contact__inner">
        <Reveal className="contact__head">
          <p className="eyebrow eyebrow--ink"><span className="eyebrow__num">04</span> Contact</p>
          <h2 id="contact-title" className="contact__title">
            Let&apos;s make<br />something <em>move.</em>
          </h2>
          <p className="contact__text">Tell me what you&apos;re building. I reply within a day.</p>
          <div className="contact__actions">
            <a className="btn btn--ink btn--lg" href={mailto}>
              Start a project <ArrowUpRight size={18} />
            </a>
            <a className="btn btn--outline-ink btn--lg" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp <ArrowUpRight size={18} />
            </a>
          </div>
        </Reveal>

        <Reveal className="contact__side" delay={120}>
          <a className="contact__mail" href={`mailto:${contact.email}`}>{contact.email}</a>
          <a className="contact__phone" href="tel:+918059224102">{contact.phone}</a>
          <p className="contact__place">Rewari, Haryana · India</p>
        </Reveal>
      </div>
    </section>
  );
}
