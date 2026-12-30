import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/assets';
import { Pause, Play } from './Icons';
import Reveal from './Reveal';

export default function MotionBand() {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let alive = true;
    const attempt = video.play();
    if (attempt && typeof attempt.then === 'function') {
      attempt.then(() => { if (alive) setPlaying(true); }).catch(() => { if (alive) setPlaying(false); });
    }
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    return () => {
      alive = false;
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      const attempt = video.play();
      if (attempt && typeof attempt.then === 'function') {
        attempt.then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <section id="motion" className="motion" aria-labelledby="motion-title">
      <Reveal className="motion__head wrap">
        <div>
          <p className="eyebrow"><span className="eyebrow__num">02</span> In motion</p>
          <h2 id="motion-title" className="section-title">Made to be <em>felt.</em></h2>
        </div>
        <p className="section-note">A small 3D loop, rendered in the browser. Motion with a reason.</p>
      </Reveal>

      <Reveal className="motion__stage" delay={80}>
        <video
          ref={videoRef}
          className="motion__video"
          poster={asset('media/motion-poster.jpg')}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Abstract 3D loop: a glossy orange sculpture, a chrome ring and spheres drift on warm paper"
          onClick={toggle}
        >
          <source src={asset('media/motion-loop.mp4')} type="video/mp4" />
        </video>
        <div className="motion__bar wrap">
          <span className="motion__tag">Three.js · 8 second loop</span>
          <button
            type="button"
            className="motion__toggle"
            onClick={toggle}
            aria-label={playing ? 'Pause the 3D loop' : 'Play the 3D loop'}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      </Reveal>
    </section>
  );
}
