import { useEffect, useRef } from 'react';
import { type AtmosphereKind, getAtmosphereConfig } from '../presentation/chapterMotion';

interface AtmosphericBackgroundProps {
  atmosphere: AtmosphereKind;
  reducedMotion: boolean;
  paused?: boolean;
  forceActive?: boolean;
}

interface AmbientParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

export function AtmosphericBackground({
  atmosphere,
  reducedMotion,
  paused = false,
  forceActive = false,
}: AtmosphericBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lightShaftRef = useRef<HTMLDivElement>(null);
  const foliageShadowRef = useRef<SVGSVGElement>(null);

  const config = getAtmosphereConfig(atmosphere);
  const isLight = config.theme === 'light';

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const forceActiveRef = useRef(forceActive);
  forceActiveRef.current = forceActive;

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isVisible = forceActiveRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.02 },
    );
    observer.observe(host);

    const finePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (!finePointer || reducedMotionRef.current) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointerTarget.x = (e.clientX / w - 0.5) * 2;
      pointerTarget.y = (e.clientY / h - 0.5) * 2;
    };

    if (finePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    const particles: AmbientParticle[] = Array.from(
      { length: Math.max(12, config.particleDensity) },
      (_, i) => {
        const s1 = Math.sin(i * 29.1 + 1.7) * 43758.5453;
        const s2 = Math.sin(i * 67.3 + 3.4) * 19384.217;
        const r1 = s1 - Math.floor(s1);
        const r2 = s2 - Math.floor(s2);
        return {
          x: r1,
          y: r2,
          r: isLight ? 1.1 + (i % 3) * 0.5 : 1.2 + (i % 4) * 0.6,
          vx: (r1 - 0.5) * (isLight ? 0.005 : 0.006),
          vy: isLight ? -(0.004 + (i % 3) * 0.003) : -(0.007 + (i % 4) * 0.004),
          alpha: isLight ? 0.15 + (i % 3) * 0.07 : 0.18 + (i % 4) * 0.08,
          phase: i * 1.15,
        };
      },
    );

    const sprite = document.createElement('canvas');
    sprite.width = 28;
    sprite.height = 28;
    const sCtx = sprite.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(14, 14, 0, 14, 14, 14);
      if (isLight) {
        grad.addColorStop(0, 'rgba(255, 246, 218, 1)');
        grad.addColorStop(0.45, 'rgba(214, 174, 108, 0.36)');
        grad.addColorStop(1, 'rgba(214, 174, 108, 0)');
      } else if (atmosphere === 'emerald-ripples') {
        grad.addColorStop(0, 'rgba(182, 242, 224, 1)');
        grad.addColorStop(0.45, 'rgba(130, 214, 192, 0.34)');
        grad.addColorStop(1, 'rgba(130, 214, 192, 0)');
      } else {
        grad.addColorStop(0, 'rgba(246, 224, 166, 1)');
        grad.addColorStop(0.45, 'rgba(232, 184, 108, 0.34)');
        grad.addColorStop(1, 'rgba(232, 184, 108, 0)');
      }
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 28, 28);
    }

    const resize = () => {
      const rect = host.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let timeoutId = 0;
    let lastTime = performance.now();

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.06, (now - lastTime) / 1000);
      lastTime = now;

      if ((!isVisible && !forceActiveRef.current) || pausedRef.current) {
        clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, 180);
        return;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const elapsed = now * 0.001;
      const speed = (reducedMotionRef.current ? 0.14 : 1.0) * config.driftSpeed;

      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * Math.min(1, dt * 4.0);
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * Math.min(1, dt * 4.0);

      // Gentle pointer-controlled background parallax + ambient light drift
      if (!reducedMotionRef.current) {
        const px = pointerSmooth.x * 14 * config.parallaxStrength;
        const py = pointerSmooth.y * 10 * config.parallaxStrength;

        if (lightShaftRef.current) {
          const shiftX = Math.sin(elapsed * 0.28) * 18 + px;
          const shiftY = Math.cos(elapsed * 0.22) * 10 + py;
          lightShaftRef.current.style.transform = `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0)`;
        }
        if (foliageShadowRef.current) {
          const sway = Math.sin(elapsed * 0.62) * 2.1;
          foliageShadowRef.current.style.transform = `rotate(${sway.toFixed(2)}deg) translate3d(${(sway * 1.6 - px * 0.65).toFixed(1)}px, ${(-py * 0.45).toFixed(1)}px, 0)`;
        }
      }

      if (isLight) {
        if (!reducedMotionRef.current) {
          ctx.save();

          // Warm window-light shafts drifting softly across cream/linen paper
          for (let b = 0; b < 3; b++) {
            const xBase =
              w * (0.14 + b * 0.30) +
              Math.sin(elapsed * 0.26 + b * 1.4) * (w * 0.035) +
              pointerSmooth.x * 16;
            const alpha = 0.075 + 0.035 * Math.sin(elapsed * 0.45 + b * 1.9);
            const grad = ctx.createLinearGradient(xBase, 0, xBase + w * 0.28, h * 0.92);
            grad.addColorStop(0, `rgba(255, 252, 244, ${(alpha * 1.8).toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(255, 245, 224, ${alpha.toFixed(3)})`);
            grad.addColorStop(1, 'rgba(255, 245, 224, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(xBase - w * 0.06, 0);
            ctx.lineTo(xBase + w * 0.14, 0);
            ctx.lineTo(xBase + w * 0.42, h);
            ctx.lineTo(xBase + w * 0.16, h);
            ctx.closePath();
            ctx.fill();
          }

          // Subtle orbiting architectural rings for Section 04 Ecosystem atmosphere
          if (config.hasOrbitalVectors) {
            const cx = w * 0.34 + pointerSmooth.x * 12;
            const cy = h * 0.52 + pointerSmooth.y * 8;
            for (let ring = 0; ring < 3; ring++) {
              const r = Math.min(w, h) * (0.24 + ring * 0.12);
              ctx.strokeStyle = `rgba(156, 69, 39, ${(0.07 - ring * 0.015).toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.setLineDash([4, 8]);
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(elapsed * (ring % 2 === 0 ? 0.03 : -0.022));
              ctx.beginPath();
              ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.stroke();

              // Quiet orbiting marker dot
              const angle = elapsed * (0.16 - ring * 0.035) + ring * 2.1;
              ctx.setLineDash([]);
              ctx.fillStyle = 'rgba(156, 69, 39, 0.26)';
              ctx.beginPath();
              ctx.arc(Math.cos(angle) * r, Math.sin(angle) * r, 3, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          ctx.restore();
        }
      } else {
        // Deep emerald atmosphere: drifting currents, glowing plumes & optional concentric ripples
        if (!reducedMotionRef.current) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';

          for (let c = 0; c < 3; c++) {
            const cx =
              w * (0.20 + c * 0.32) +
              Math.sin(elapsed * 0.22 + c * 1.8) * (w * 0.07) +
              pointerSmooth.x * 18;
            const cy =
              h * (0.28 + (c % 2) * 0.38) +
              Math.cos(elapsed * 0.19 + c * 1.3) * (h * 0.06) +
              pointerSmooth.y * 12;
            const rad = Math.max(w, h) * (0.28 + c * 0.05);
            const plume = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
            const inner =
              atmosphere === 'emerald-to-sunrise' && c === 0
                ? 'rgba(232, 184, 108, 0.12)'
                : atmosphere === 'emerald-ripples' && c === 1
                  ? 'rgba(92, 196, 176, 0.11)'
                  : 'rgba(34, 118, 98, 0.13)';
            plume.addColorStop(0, inner);
            plume.addColorStop(1, 'rgba(6, 28, 26, 0)');
            ctx.fillStyle = plume;
            ctx.fillRect(0, 0, w, h);
          }

          // Concentric soft ripples for Section 05 Demand Pools
          if (config.hasNetworkRipples) {
            const origins = [
              { x: w * 0.26, y: h * 0.42 },
              { x: w * 0.72, y: h * 0.56 },
            ];
            origins.forEach((origin, oIdx) => {
              for (let k = 0; k < 3; k++) {
                const phase = ((elapsed * 0.22 + oIdx * 0.45 + k * 0.33) % 1);
                const radius = phase * Math.min(w, h) * 0.34;
                const alpha = (1 - phase) * 0.11;
                ctx.strokeStyle = `rgba(142, 214, 198, ${alpha.toFixed(3)})`;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.arc(origin.x + pointerSmooth.x * 10, origin.y + pointerSmooth.y * 8, radius, 0, Math.PI * 2);
                ctx.stroke();
              }
            });
          }

          // Subtle orbiting rings for Section 04 Ecosystem over underwater backdrop
          if (config.hasOrbitalVectors) {
            const cx = w * 0.32 + pointerSmooth.x * 12;
            const cy = h * 0.52 + pointerSmooth.y * 8;
            for (let ring = 0; ring < 3; ring++) {
              const r = Math.min(w, h) * (0.24 + ring * 0.11);
              ctx.strokeStyle = `rgba(245, 208, 138, ${(0.065 - ring * 0.015).toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.setLineDash([4, 8]);
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(elapsed * (ring % 2 === 0 ? 0.028 : -0.02));
              ctx.beginPath();
              ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.stroke();

              const angle = elapsed * (0.15 - ring * 0.03) + ring * 2.1;
              ctx.setLineDash([]);
              ctx.fillStyle = 'rgba(142, 214, 198, 0.24)';
              ctx.beginPath();
              ctx.arc(Math.cos(angle) * r, Math.sin(angle) * r, 2.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          // Gentle drifting horizon water current lines
          for (let r = 0; r < 4; r++) {
            const yBase = h * (0.22 + r * 0.19);
            ctx.beginPath();
            ctx.strokeStyle =
              atmosphere === 'emerald-ripples'
                ? 'rgba(142, 214, 198, 0.065)'
                : 'rgba(230, 196, 126, 0.055)';
            ctx.lineWidth = 1.2;
            for (let x = 0; x <= w; x += Math.max(24, Math.floor(w / 18))) {
              const wy =
                yBase +
                Math.sin(x * 0.004 + elapsed * 0.45 + r * 1.2) * 16 +
                Math.cos(x * 0.002 - elapsed * 0.3) * 10;
              if (x === 0) ctx.moveTo(x, wy);
              else ctx.lineTo(x, wy);
            }
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      // Floating motes / atmospheric particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + Math.sin(elapsed * 0.55 + p.phase) * 0.003) * dt * speed;
        p.y += p.vy * dt * speed;

        if (p.y < -0.02) p.y = 1.02;
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;

        const shimmer = 0.62 + 0.38 * Math.sin(elapsed * 1.25 + p.phase);
        const radius = p.r * 4.5;
        ctx.globalAlpha = p.alpha * shimmer;
        ctx.drawImage(
          sprite,
          p.x * w - radius,
          p.y * h - radius,
          radius * 2,
          radius * 2,
        );
      }
      ctx.globalAlpha = 1;

      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        rafId = requestAnimationFrame(tick);
      }, 36);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      window.removeEventListener('resize', resize);
      if (finePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
    };
  }, [
    atmosphere,
    config.driftSpeed,
    config.hasNetworkRipples,
    config.hasOrbitalVectors,
    config.parallaxStrength,
    config.particleDensity,
    isLight,
  ]);

  return (
    <div
      ref={hostRef}
      data-atmosphere={atmosphere}
      data-testid="atmospheric-background"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div
        ref={lightShaftRef}
        className="absolute -inset-8 will-change-transform"
        style={{
          background: isLight
            ? `linear-gradient(${config.lightAngleDeg}deg, ${config.primaryTint} 0%, transparent 52%, ${config.secondaryTint} 100%)`
            : `radial-gradient(ellipse 68% 54% at 80% 22%, ${config.primaryTint}, transparent 72%), radial-gradient(ellipse 56% 48% at 18% 76%, ${config.secondaryTint}, transparent 72%)`,
        }}
      />

      {config.hasBotanicalShadow && (
        <svg
          ref={foliageShadowRef}
          viewBox="0 0 280 200"
          className={`absolute -right-6 top-6 h-40 w-56 will-change-transform sm:h-52 sm:w-72 ${
            isLight ? 'opacity-[0.15]' : 'opacity-[0.13]'
          }`}
          style={{ transformOrigin: '95% 8%' }}
        >
          <path
            d="M270 12 C210 42, 154 88, 92 134"
            stroke={isLight ? '#465743' : '#8ed6c6'}
            strokeWidth="2.4"
            fill="none"
          />
          <ellipse
            cx="198"
            cy="52"
            rx="19"
            ry="9"
            transform="rotate(-24 198 52)"
            fill={isLight ? '#566952' : '#58a894'}
          />
          <ellipse
            cx="156"
            cy="84"
            rx="17"
            ry="8"
            transform="rotate(18 156 84)"
            fill={isLight ? '#566952' : '#58a894'}
          />
          <ellipse
            cx="124"
            cy="108"
            rx="15"
            ry="7.5"
            transform="rotate(-35 124 108)"
            fill={isLight ? '#6a7a5f' : '#d8b46a'}
          />
          <circle
            cx="214"
            cy="72"
            r="9"
            fill={isLight ? '#fdfaf4' : '#f5d08a'}
            fillOpacity={isLight ? 0.9 : 0.35}
          />
        </svg>
      )}

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
