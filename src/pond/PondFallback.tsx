import { useEffect, useRef, useState } from 'react';
import {
  KOI_SPRITE_CROPS,
  KOI_SPRITE_SHEET_HEIGHT,
  KOI_SPRITE_SHEET_WIDTH,
  POND_ASPECT,
  computeCoverUvTransform,
  createInitialKoiStates,
  screenToPondUv,
  stepKoiStates,
} from './koiSimulation';

interface FallbackRipple {
  id: number;
  xPct: number;
  yPct: number;
}

interface PondFallbackProps {
  reducedMotion: boolean;
  paused?: boolean;
  onInteractionCount?: (count: number) => void;
}

export function PondFallback({
  reducedMotion,
  paused = false,
  onInteractionCount,
}: PondFallbackProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ripples, setRipples] = useState<FallbackRipple[]>([]);
  const interactionCountRef = useRef(0);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pondImg = new Image();
    const koiImg = new Image();
    pondImg.src = '/assets/aistudio/image_dbbd0818.png';
    koiImg.src = '/assets/aistudio/image_12328888.png';

    let assetsLoaded = 0;
    const onLoad = () => {
      assetsLoaded += 1;
    };
    pondImg.onload = onLoad;
    koiImg.onload = onLoad;

    const kois = createInitialKoiStates();
    const pointer = { x: 0.5, y: 0.5, active: false, pulseX: 0.5, pulseY: 0.5, pulseStrength: 0 };
    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!pausedRef.current) {
        stepKoiStates(kois, dt, pointer, reducedMotion);
        pointer.pulseStrength *= Math.exp(-dt * 2.5);
      }

      const w = canvas.width;
      const h = canvas.height;
      const cover = computeCoverUvTransform(w, h, POND_ASPECT);

      if (assetsLoaded >= 1 && pondImg.complete) {
        const sx = cover.offsetX * pondImg.naturalWidth;
        const sy = (1 - cover.offsetY - cover.visibleHeight) * pondImg.naturalHeight;
        const sw = cover.visibleWidth * pondImg.naturalWidth;
        const sh = cover.visibleHeight * pondImg.naturalHeight;
        ctx.drawImage(pondImg, sx, sy, sw, sh, 0, 0, w, h);
      } else {
        ctx.fillStyle = '#072a26';
        ctx.fillRect(0, 0, w, h);
      }

      if (assetsLoaded >= 2 && koiImg.complete) {
        for (const koi of kois) {
          const crop = KOI_SPRITE_CROPS[koi.spriteIndex];
          const screenX = ((koi.x - cover.offsetX) / cover.visibleWidth) * w;
          const screenY = (1 - (koi.y - cover.offsetY) / cover.visibleHeight) * h;
          const fishH = (koi.length / cover.visibleHeight) * h;
          const fishW = fishH * (crop.width / crop.height);

          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(-(koi.heading - Math.PI / 2));
          ctx.globalAlpha = 0.82 - koi.depth * 0.25;
          ctx.drawImage(
            koiImg,
            (crop.x / KOI_SPRITE_SHEET_WIDTH) * koiImg.naturalWidth,
            (crop.y / KOI_SPRITE_SHEET_HEIGHT) * koiImg.naturalHeight,
            (crop.width / KOI_SPRITE_SHEET_WIDTH) * koiImg.naturalWidth,
            (crop.height / KOI_SPRITE_SHEET_HEIGHT) * koiImg.naturalHeight,
            -fishW / 2,
            -fishH / 2,
            fishW,
            fishH,
          );
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  const spawnCssRipple = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const yPct = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
    const cover = computeCoverUvTransform(rect.width, rect.height, POND_ASPECT);
    screenToPondUv(clientX, clientY, rect, cover);

    interactionCountRef.current += 1;
    onInteractionCount?.(interactionCountRef.current);

    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-6), { id, xPct, yPct }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 1800);
  };

  return (
    <div
      ref={containerRef}
      data-testid="pond-surface"
      data-renderer-mode="fallback"
      data-koi-count="4"
      onPointerDown={(e) => spawnCssRipple(e.clientX, e.clientY)}
      className="fixed inset-0 overflow-hidden bg-[#061c1a]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f5d08a]/50 animate-ping"
          style={{
            left: `${r.xPct}%`,
            top: `${r.yPct}%`,
            width: '72px',
            height: '72px',
          }}
        />
      ))}
    </div>
  );
}
