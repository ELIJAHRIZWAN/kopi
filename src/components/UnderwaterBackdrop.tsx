import { useEffect, useRef, useState } from 'react';

interface UnderwaterBackdropProps {
  activeRef: React.MutableRefObject<boolean>;
  opacityRef: React.MutableRefObject<number>;
  zoomRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  paused?: boolean;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

export function UnderwaterBackdrop({
  activeRef,
  opacityRef,
  zoomRef,
  reducedMotion,
  paused = false,
}: UnderwaterBackdropProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const raysLayerRef = useRef<HTMLDivElement>(null);
  const mapleMaskRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const imgWrap = imgWrapRef.current;
    const raysLayer = raysLayerRef.current;
    const mapleMask = mapleMaskRef.current;
    if (!canvas || !container || !imgWrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Particle[] = Array.from({ length: 34 }, (_, i) => {
      const s1 = Math.sin(i * 19.3 + 0.7) * 43758.5453;
      const s2 = Math.sin(i * 73.1 + 2.1) * 23421.631;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      return {
        x: r1,
        y: r2,
        r: 1.0 + (i % 4) * 0.55,
        vx: (r1 - 0.5) * 0.008,
        vy: -(0.011 + (i % 4) * 0.005),
        alpha: 0.24 + (i % 4) * 0.11,
        phase: i * 0.85,
      };
    });

    const moteSprite = document.createElement('canvas');
    moteSprite.width = 24;
    moteSprite.height = 24;
    const mCtx = moteSprite.getContext('2d');
    if (mCtx) {
      const g = mCtx.createRadialGradient(12, 12, 0, 12, 12, 12);
      g.addColorStop(0, 'rgba(246, 224, 166, 1)');
      g.addColorStop(0.45, 'rgba(246, 224, 166, 0.35)');
      g.addColorStop(1, 'rgba(246, 224, 166, 0)');
      mCtx.fillStyle = g;
      mCtx.fillRect(0, 0, 24, 24);
    }

    const causticBandSprite = document.createElement('canvas');
    causticBandSprite.width = 256;
    causticBandSprite.height = 36;
    const cCtx = causticBandSprite.getContext('2d');
    if (cCtx) {
      const cg = cCtx.createRadialGradient(128, 18, 4, 128, 18, 120);
      cg.addColorStop(0, 'rgba(255, 238, 186, 0.95)');
      cg.addColorStop(0.45, 'rgba(242, 214, 148, 0.32)');
      cg.addColorStop(1, 'rgba(242, 214, 148, 0)');
      cCtx.fillStyle = cg;
      cCtx.fillRect(0, 0, 256, 36);
    }

    const resize = () => {
      canvas.width = Math.max(1, window.innerWidth);
      canvas.height = Math.max(1, window.innerHeight);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let timeoutId = 0;
    let lastTime = performance.now();

    const finePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || reducedMotionRef.current) return;
      pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerTarget.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    if (finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.06, (now - lastTime) / 1000);
      lastTime = now;

      const op = opacityRef.current;
      container.style.opacity = op.toFixed(3);
      container.style.visibility = op > 0.005 ? 'visible' : 'hidden';

      const z = zoomRef.current;
      imgWrap.style.transform = `scale(${z.toFixed(4)})`;

      if (!activeRef.current || op <= 0.005 || pausedRef.current) {
        clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, 160);
        return;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const speedScale = reducedMotionRef.current ? 0.16 : 1.0;
      const elapsed = now * 0.001;

      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * Math.min(1, dt * 3.8);
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * Math.min(1, dt * 3.8);

      // Subtle volumetric sunbeam breathing, sway & desktop pointer depth
      if (raysLayer && !reducedMotionRef.current) {
        const swayX = Math.sin(elapsed * 0.32) * 14 + pointerSmooth.x * 16;
        const rot = Math.sin(elapsed * 0.24) * 1.4 + pointerSmooth.x * 1.2;
        raysLayer.style.transform = `translate3d(${swayX.toFixed(1)}px, ${(pointerSmooth.y * 8).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        raysLayer.style.opacity = (0.44 + Math.sin(elapsed * 0.55) * 0.10).toFixed(3);
      }

      // Localized top-left red maple & side plant subtle sway
      if (mapleMask && !reducedMotionRef.current) {
        const mx = Math.sin(elapsed * 0.85) * 4 - pointerSmooth.x * 10;
        const my = Math.cos(elapsed * 0.7) * 2.5 - pointerSmooth.y * 6;
        mapleMask.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
      }

      // Animated underwater sunbeam shafts & top surface caustic wavelets
      if (!reducedMotionRef.current) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        for (let b = 0; b < 5; b++) {
          const originX = w * (0.48 + b * 0.095) + Math.sin(elapsed * 0.35 + b * 1.2) * (w * 0.025);
          const spreadBottom = w * (0.065 + b * 0.012);
          const beamAlpha = 0.045 + 0.025 * Math.sin(elapsed * 0.68 + b * 1.7);

          const grad = ctx.createLinearGradient(originX, 0, originX - w * 0.16, h * 0.84);
          grad.addColorStop(0, `rgba(255, 232, 168, ${(beamAlpha * 1.5).toFixed(3)})`);
          grad.addColorStop(0.52, `rgba(218, 238, 198, ${(beamAlpha * 0.65).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(218, 238, 198, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(originX - 24, 0);
          ctx.lineTo(originX + 24, 0);
          ctx.lineTo(originX - w * 0.14 + spreadBottom, h * 0.86);
          ctx.lineTo(originX - w * 0.18 - spreadBottom * 0.6, h * 0.86);
          ctx.closePath();
          ctx.fill();
        }

        // Animated water surface refraction shimmer along top 16%
        for (let r = 0; r < 8; r++) {
          const rx = w * (0.25 + r * 0.09) + Math.sin(elapsed * 0.9 + r * 1.3) * 28;
          const ry = h * (0.02 + (r % 3) * 0.035) + Math.cos(elapsed * 1.1 + r) * 6;
          const rw = w * (0.10 + (r % 3) * 0.04);
          ctx.globalAlpha = 0.11 + 0.07 * Math.sin(elapsed * 1.4 + r * 0.9);
          ctx.drawImage(causticBandSprite, rx - rw * 0.5, ry, rw, 16 + (r % 3) * 6);
        }

        ctx.restore();
      }

      // Floating golden underwater particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + Math.sin(elapsed * 0.6 + p.phase) * 0.004) * dt * speedScale;
        p.y += p.vy * dt * speedScale;

        if (p.y < -0.02) p.y = 1.02;
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;

        const shimmer = 0.65 + 0.35 * Math.sin(elapsed * 1.4 + p.phase);
        const radius = p.r * 4.5;
        ctx.globalAlpha = p.alpha * shimmer;
        ctx.drawImage(
          moteSprite,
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
      }, 32);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      window.removeEventListener('resize', resize);
      if (finePointer) {
        window.removeEventListener('pointermove', onPointerMove);
      }
    };
  }, [activeRef, opacityRef, zoomRef]);

  return (
    <div
      ref={containerRef}
      data-testid="underwater-backdrop"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden bg-[#041b19] opacity-0"
      style={{ visibility: 'hidden' }}
    >
      <div
        ref={imgWrapRef}
        className="absolute inset-0 will-change-transform"
        style={{ transformOrigin: '52% 22%' }}
      >
        {!imgFailed && (
          <img
            src="/assets/aistudio/image_82302d7e.png"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* Localized soft shadow/light sway over top-left maple & side water fronds */}
      <div
        ref={mapleMaskRef}
        className="absolute inset-0 will-change-transform"
        style={{
          background:
            'radial-gradient(ellipse 30% 22% at 14% 8%, rgba(255, 196, 128, 0.10) 0%, transparent 72%), radial-gradient(ellipse 14% 38% at 6% 62%, rgba(164, 232, 198, 0.08) 0%, transparent 75%), radial-gradient(ellipse 16% 34% at 92% 68%, rgba(164, 232, 198, 0.08) 0%, transparent 75%)',
        }}
      />

      {/* Volumetric golden light rays entering from the pond surface above */}
      <div
        ref={raysLayerRef}
        className="absolute -inset-6 opacity-45 mix-blend-screen will-change-transform"
        style={{
          transformOrigin: '60% 0%',
          background:
            'conic-gradient(from 155deg at 60% -10%, transparent 0deg, transparent 10deg, rgba(246, 214, 138, 0.24) 20deg, transparent 32deg, rgba(212, 238, 210, 0.16) 44deg, transparent 58deg, rgba(246, 214, 138, 0.18) 72deg, transparent 90deg, transparent 360deg)',
          maskImage:
            'linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.48) 58%, transparent 94%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.48) 58%, transparent 94%)',
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Measured contrast veil for readable editorial prose */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(3, 21, 19, 0.34) 0%, rgba(3, 21, 19, 0.56) 52%, rgba(3, 21, 19, 0.72) 100%)',
        }}
      />
    </div>
  );
}
