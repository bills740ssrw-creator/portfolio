import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { asset } from '../lib/assets';

const CARD_W = 1024;
const CARD_H = 704;

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCover(ctx, image, x, y, w, h) {
  const scale = Math.max(w / image.width, h / image.height);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (image.width - sw) / 2;
  const sy = (image.height - sh) / 2;
  ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
}

function drawCard(canvas, item, image) {
  const ctx = canvas.getContext('2d');
  const x = 22;
  const y = 18;
  const w = 980;
  const h = 654;
  const radius = 34;
  const bar = 58;

  ctx.clearRect(0, 0, CARD_W, CARD_H);

  // Soft drop shadow lifts the browser card off the dark stage.
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 26;
  roundedRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = '#171512';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  ctx.fillStyle = '#1b1916';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#26231f';
  ctx.fillRect(x, y, w, bar);

  const dots = [
    ['#ff5a2a', 56],
    ['#d9d2c5', 82],
    ['#6a6259', 108],
  ];
  for (const [color, cx] of dots) {
    ctx.beginPath();
    ctx.arc(cx, 47, 8, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  roundedRect(ctx, 138, 31, 830, 32, 16);
  ctx.fillStyle = 'rgba(241, 238, 230, 0.08)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(160, 47, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ff5a2a';
  ctx.fill();
  ctx.fillStyle = 'rgba(241, 238, 230, 0.74)';
  ctx.font = '600 20px Manrope, Helvetica, Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(item.domain, 178, 48, 750);

  const contentY = y + bar;
  const contentH = h - bar;
  if (image) {
    drawCover(ctx, image, x, contentY, w, contentH);
  } else {
    const gradient = ctx.createLinearGradient(x, contentY, x + w, contentY + contentH);
    gradient.addColorStop(0, '#2b2620');
    gradient.addColorStop(1, '#4a382d');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, contentY, w, contentH);
    ctx.fillStyle = 'rgba(241, 238, 230, 0.9)';
    ctx.font = '700 52px "Bricolage Grotesque", Helvetica, Arial, sans-serif';
    ctx.fillText(item.title, x + 46, contentY + contentH / 2, w - 92);
  }

  ctx.restore();

  roundedRect(ctx, x, y, w, h, radius);
  ctx.strokeStyle = 'rgba(241, 238, 230, 0.2)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

const HeroScene = forwardRef(function HeroScene({ items, onActiveChange, onReady }, ref) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const apiRef = useRef(null);
  const [ready, setReady] = useState(false);
  const callbacksRef = useRef({ onActiveChange, onReady });
  callbacksRef.current = { onActiveChange, onReady };

  useImperativeHandle(ref, () => ({
    next: () => apiRef.current?.next(),
    prev: () => apiRef.current?.prev(),
    goTo: (index) => apiRef.current?.goTo(index),
  }), []);

  useEffect(() => {
    let cancelled = false;
    let dispose = null;

    async function init() {
      const THREE = await import('three');
      const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
      if (cancelled) return;

      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        return;
      }

      const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      let reducedMotion = reduceQuery.matches;

      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
      camera.position.set(0, 0.28, 7.4);
      camera.lookAt(0, -0.04, 0);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.9;
      pmrem.dispose();

      scene.add(new THREE.HemisphereLight(0xfff1de, 0x2c251f, 0.5));
      const key = new THREE.DirectionalLight(0xfff1dc, 2.6);
      key.position.set(-3.2, 4.5, 5);
      scene.add(key);
      const accentLight = new THREE.PointLight(0xff4a1c, 26, 16, 2);
      accentLight.position.set(3.2, 0.4, 2.8);
      scene.add(accentLight);

      const disposables = [];
      const track = (resource) => {
        disposables.push(resource);
        return resource;
      };

      const chromeMat = track(new THREE.MeshStandardMaterial({
        color: 0xf2efe6,
        roughness: 0.08,
        metalness: 1,
        envMapIntensity: 1.5,
      }));
      const glossMat = track(new THREE.MeshPhysicalMaterial({
        color: 0xff3a0a,
        roughness: 0.24,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.05,
      }));
      const paperMat = track(new THREE.MeshStandardMaterial({
        color: 0xe7e2d6,
        roughness: 0.62,
        metalness: 0,
      }));

      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(2.55, 0.05, 20, 180)), chromeMat);
      ring.position.set(0, 0.12, -2.7);
      ring.rotation.set(1.24, 0.22, 0.28);
      scene.add(ring);

      const accentBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.4, 48, 32)), glossMat);
      accentBall.position.set(2.05, 1.22, -2.45);
      scene.add(accentBall);

      const paperBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 36, 24)), paperMat);
      paperBall.position.set(-2.08, -1.18, -1.9);
      scene.add(paperBall);

      const floaters = [
        { mesh: new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 32, 20)), chromeMat), base: [-2.45, 1.12, -2.9], amp: 0.1, speed: 0.7, phase: 0.4 },
        { mesh: new THREE.Mesh(track(new THREE.SphereGeometry(0.075, 32, 20)), chromeMat), base: [2.35, -0.98, -2.9], amp: 0.12, speed: 0.55, phase: 1.9 },
        { mesh: new THREE.Mesh(track(new THREE.SphereGeometry(0.1, 32, 20)), glossMat), base: [1.82, -1.42, -1.5], amp: 0.09, speed: 0.8, phase: 3.1 },
      ];
      for (const floater of floaters) {
        floater.mesh.position.set(...floater.base);
        scene.add(floater.mesh);
      }

      const cardGeometry = track(new THREE.PlaneGeometry(2.86, 1.97));
      const cards = [];

      if (document.fonts?.ready) {
        await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 700))]);
      }
      if (cancelled) {
        // The init was cancelled while fonts were loading.
        disposables.forEach((resource) => resource.dispose?.());
        envRT.dispose();
        renderer.dispose();
        return;
      }

      items.forEach((item) => {
        const cardCanvas = document.createElement('canvas');
        cardCanvas.width = CARD_W;
        cardCanvas.height = CARD_H;
        drawCard(cardCanvas, item, null);
        const texture = track(new THREE.CanvasTexture(cardCanvas));
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const material = track(new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        }));
        const mesh = new THREE.Mesh(cardGeometry, material);
        mesh.renderOrder = 2;
        scene.add(mesh);
        const entry = { mesh, material, texture, item };
        cards.push(entry);

        const image = new Image();
        image.decoding = 'async';
        image.onload = () => {
          if (cancelled) return;
          drawCard(cardCanvas, item, image);
          texture.needsUpdate = true;
        };
        image.src = asset(item.image);
      });

      const N = items.length;
      let progress = 0;
      let target = 0;
      let active = 0;
      let dragging = false;
      let moved = false;
      let hovered = false;
      let focused = false;
      let autoTimer = 0;
      let time = 0;
      let visible = true;
      let pointerId = null;
      let startX = 0;
      let startProgress = 0;
      let lastX = 0;
      let lastMoveTime = 0;
      let velocity = 0;

      const mod = (value) => ((value % N) + N) % N;
      const emitActive = () => {
        const index = mod(Math.round(target));
        if (index !== active) {
          active = index;
          callbacksRef.current.onActiveChange?.(index);
        }
      };
      const setTarget = (value) => {
        target = value;
        autoTimer = 0;
        emitActive();
      };

      apiRef.current = {
        next: () => setTarget(Math.round(target) + 1),
        prev: () => setTarget(Math.round(target) - 1),
        goTo: (index) => {
          const base = Math.round(target);
          let delta = mod(index - mod(base));
          if (delta > N / 2) delta -= N;
          setTarget(base + delta);
        },
      };

      function resize() {
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (!width || !height) return;
        const aspect = width / height;
        const narrow = width < 520 && aspect < 0.9;
        renderer.setSize(width, height, false);
        camera.aspect = aspect;
        camera.position.z = narrow ? 8.15 : aspect < 0.98 ? 6.9 : aspect < 1.12 ? 7.15 : 7.4;
        camera.updateProjectionMatrix();
      }

      resize();
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);

      const intersectionObserver = new IntersectionObserver(
        ([entry]) => { visible = entry.isIntersecting; },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(container);

      const motionListener = (event) => { reducedMotion = event.matches; };
      reduceQuery.addEventListener?.('change', motionListener);

      function onPointerDown(event) {
        if (event.button !== 0 && event.pointerType === 'mouse') return;
        pointerId = event.pointerId;
        dragging = true;
        moved = false;
        startX = event.clientX;
        lastX = event.clientX;
        startProgress = progress;
        lastMoveTime = performance.now();
        velocity = 0;
        autoTimer = 0;
        container.classList.add('is-dragging');
        canvas.setPointerCapture?.(event.pointerId);
      }

      function onPointerMove(event) {
        if (!dragging || event.pointerId !== pointerId) return;
        const dxTotal = event.clientX - startX;
        if (Math.abs(dxTotal) > 7) moved = true;
        const width = container.clientWidth || 600;
        const stepPerPixel = 1 / Math.max(140, width * 0.27);
        progress = startProgress - dxTotal * stepPerPixel;
        target = progress;
        const now = performance.now();
        const dtMove = Math.max(1, now - lastMoveTime) / 1000;
        const dx = event.clientX - lastX;
        velocity = -(dx * stepPerPixel) / dtMove;
        lastX = event.clientX;
        lastMoveTime = now;
      }

      function endDrag(event) {
        if (!dragging || (event && event.pointerId !== pointerId)) return;
        const wasCancelled = event?.type === 'pointercancel';
        dragging = false;
        container.classList.remove('is-dragging');
        if (pointerId !== null) {
          try { canvas.releasePointerCapture?.(pointerId); } catch { /* pointer already released */ }
        }
        pointerId = null;
        if (moved) {
          const fling = Math.max(-1.5, Math.min(1.5, velocity * 0.16));
          target = Math.round(progress + fling);
          emitActive();
        } else {
          target = Math.round(progress);
          emitActive();
          const item = items[mod(target)];
          if (!wasCancelled && item?.url) window.open(item.url, '_blank', 'noopener,noreferrer');
        }
        autoTimer = 0;
      }

      const onPointerEnter = () => { hovered = true; };
      const onPointerLeave = () => { hovered = false; };
      const onFocusIn = () => { focused = true; };
      const onFocusOut = () => { focused = false; };

      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);
      container.addEventListener('pointerenter', onPointerEnter);
      container.addEventListener('pointerleave', onPointerLeave);
      container.addEventListener('focusin', onFocusIn);
      container.addEventListener('focusout', onFocusOut);

      const clock = new THREE.Clock();
      let raf = 0;

      function renderFrame() {
        raf = requestAnimationFrame(renderFrame);
        const elapsed = clock.getDelta();
        const dt = Math.min(elapsed, 0.05);
        if (!visible) return;
        time += dt;

        if (dragging) {
          autoTimer = 0;
        } else {
          const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 6.2);
          progress += (target - progress) * ease;
          if (Math.abs(target - progress) < 0.0005) progress = target;
          if (!reducedMotion && !hovered && !focused) {
            autoTimer += Math.min(elapsed, 1);
            if (autoTimer > 4.4) {
              autoTimer = 0;
              setTarget(Math.round(target) + 1);
            }
          }
        }

        for (let i = 0; i < cards.length; i += 1) {
          const card = cards[i];
          const raw = i - progress;
          const d = ((raw + N / 2) % N + N) % N - N / 2;
          const abs = Math.abs(d);
          card.mesh.visible = abs < 2.42;
          if (!card.mesh.visible) continue;
          card.mesh.position.set(
            d * 1.5,
            Math.sin(time * 0.8 + i * 1.6) * 0.03 - abs * 0.03,
            -abs * 0.62 - d * d * 0.055
          );
          card.mesh.rotation.set(
            Math.sin(time * 0.55 + i * 1.1) * 0.012,
            -d * 0.3,
            Math.sin(time * 0.45 + i * 1.4) * 0.01
          );
          card.mesh.scale.setScalar(1 - Math.min(abs, 2.4) * 0.075);
          card.material.opacity = abs <= 1.75 ? 1 : Math.max(0, 1 - (abs - 1.75) / 0.67);
        }

        ring.rotation.z = 0.28 + time * 0.09;
        ring.position.y = 0.12 + Math.sin(time * 0.6) * 0.05;
        accentBall.position.y = 1.22 + Math.sin(time * 0.7 + 0.8) * 0.1;
        accentBall.position.x = 2.05 + Math.cos(time * 0.5) * 0.06;
        paperBall.position.y = -1.18 + Math.sin(time * 0.8 + 2) * 0.08;
        for (const floater of floaters) {
          floater.mesh.position.set(
            floater.base[0],
            floater.base[1] + Math.sin(time * floater.speed + floater.phase) * floater.amp,
            floater.base[2]
          );
        }
        camera.position.x = Math.sin(time * 0.22) * 0.1;
        camera.lookAt(0, -0.04, 0);

        renderer.render(scene, camera);
      }

      renderFrame();
      setReady(true);
      callbacksRef.current.onReady?.();

      dispose = () => {
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        reduceQuery.removeEventListener?.('change', motionListener);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', endDrag);
        canvas.removeEventListener('pointercancel', endDrag);
        container.removeEventListener('pointerenter', onPointerEnter);
        container.removeEventListener('pointerleave', onPointerLeave);
        container.removeEventListener('focusin', onFocusIn);
        container.removeEventListener('focusout', onFocusOut);
        container.classList.remove('is-dragging');
        apiRef.current = null;
        disposables.forEach((resource) => resource.dispose?.());
        envRT.dispose();
        renderer.dispose();
      };
    }

    init().catch((error) => {
      console.warn('3D hero unavailable, using static fallback.', error);
    });

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [items]);

  const fallback = items.length > 2 ? [items[0], items[1], items[items.length - 1]] : items;

  return (
    <div ref={containerRef} className={`scene ${ready ? 'is-ready' : ''}`}>
      <div className="scene__fallback" aria-hidden="true">
        {fallback.map((item, index) => (
          <img
            key={item.id}
            src={asset(item.image)}
            alt=""
            className={`scene__fallback-card scene__fallback-card--${index}`}
            draggable="false"
          />
        ))}
      </div>
      <canvas
        ref={canvasRef}
        className="scene__canvas"
        aria-label={`Interactive 3D carousel of ${items.length} live projects. Drag, or use the previous and next buttons.`}
        role="img"
      />
      <div className="scene__top">
        <span className="scene__label">Live work</span>
        <span className="scene__label scene__label--hint">Drag to spin</span>
      </div>
    </div>
  );
});

export default HeroScene;
