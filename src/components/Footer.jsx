import { useEffect, useState } from 'react';
import { ArrowUpRight, Spark } from './Icons';

const LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#motion', label: 'Motion' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

export default function Footer() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const format = () => {
      try {
        return new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
        }).format(new Date());
      } catch {
        return '';
      }
    };
    const update = () => setTime(format());
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <div className="footer__brand">
          <a className="brand brand--light" href="#top" aria-label="Deepanshu, back to top">
            <span className="brand__mark" aria-hidden="true"><Spark size={13} /></span>
            <span>Deepanshu</span>
          </a>
          <p>Independent developer · Rewari, India</p>
        </div>

        <nav className="footer__nav" aria-label="Footer">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href}>{link.label}</a>
          ))}
        </nav>

        <div className="footer__meta">
          <span className="footer__time">Rewari · {time || '--:--'} IST</span>
          <a className="footer__top" href="#top">Back to top <ArrowUpRight size={14} /></a>
          <span>© 2026 Deepanshu</span>
        </div>
      </div>
    </footer>
  );
}
