import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Spark } from './Icons';
import { contact } from '../data/projects';

const LINKS = [
  { href: '#work', label: 'Work', index: '01' },
  { href: '#about', label: 'About', index: '02' },
  { href: '#contact', label: 'Contact', index: '03' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const progressRef = useRef(null);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${value})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const closeMenu = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const menuButton = menuButtonRef.current;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeMenu();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = menuRef.current?.querySelectorAll('a[href], button:not([disabled])');
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      menuButton?.focus();
    };
  }, [open, closeMenu]);

  return (
    <>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="nav__inner wrap">
          <a className="brand" href="#top" aria-label="Deepanshu, back to top">
            <span className="brand__mark" aria-hidden="true"><Spark size={13} /></span>
            <span>Deepanshu</span>
          </a>

          <nav className="nav__links" aria-label="Primary">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href}>{link.label}</a>
            ))}
          </nav>

          <a className="btn btn--ink nav__cta" href="#contact">
            Let&apos;s talk <ArrowUpRight size={15} />
          </a>

          <button
            ref={menuButtonRef}
            type="button"
            className="nav__menu-btn"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
          >
            Menu
            <span className="nav__menu-icon" aria-hidden="true"><span /><span /></span>
          </button>
        </div>
        <div className="nav__progress" ref={progressRef} aria-hidden="true" />
      </header>

      {open && (
        <div className="menu" id="site-menu" role="dialog" aria-modal="true" aria-label="Site menu" ref={menuRef}>
          <div className="menu__top wrap">
            <span className="brand brand--light">
              <span className="brand__mark" aria-hidden="true"><Spark size={13} /></span>
              <span>Deepanshu</span>
            </span>
            <button ref={closeButtonRef} type="button" className="menu__close" onClick={closeMenu}>
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
          <nav className="menu__links wrap" aria-label="Mobile">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={closeMenu}>
                <span className="menu__index">{link.index}</span>
                <span>{link.label}</span>
                <ArrowUpRight size={28} />
              </a>
            ))}
          </nav>
          <div className="menu__foot wrap">
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </div>
      )}
    </>
  );
}
