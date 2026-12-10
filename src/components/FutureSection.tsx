import { useEffect, useRef, useState } from 'react';
import {
  CLOSING_STATUS_STATEMENT,
  EXPANSION_RULE_STATEMENT,
  MARKET_STRATEGY_STATEMENT,
  ROADMAP_MILESTONES,
} from '../presentation/chapters';
import { AtmosphericBackground } from './AtmosphericBackground';

interface FutureSectionProps {
  roadmapProgress: number;
  onReturnToOpening: () => void;
  reducedMotion: boolean;
  paused?: boolean;
  presentationStage?: boolean;
}

interface LakeKoiSeed {
  baseX: number;
  baseY: number;
  scale: number;
  speed: number;
  phase: number;
  driftAmp: number;
  variant: 'kohaku' | 'ogon';
}

const LAKE_KOI: readonly LakeKoiSeed[] = [
  { baseX: 0.18, baseY: 0.74, scale: 1.0, speed: 0.032, phase: 0.4, driftAmp: 0.025, variant: 'kohaku' },
  { baseX: 0.44, baseY: 0.81, scale: 0.82, speed: 0.026, phase: 2.1, driftAmp: 0.02, variant: 'ogon' },
  { baseX: 0.62, baseY: 0.70, scale: 0.68, speed: 0.022, phase: 4.0, driftAmp: 0.018, variant: 'kohaku' },
];

function drawPainterlyKoi(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  scale: number,
  phase: number,
  variant: 'kohaku' | 'ogon',
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);

  const wag = Math.sin(phase * 3.8) * 4.5;
  const tailWag = Math.sin(phase * 3.8 - 1.1) * 7.5;

  ctx.save();
  ctx.translate(2, 5);
  ctx.fillStyle = 'rgba(6, 28, 26, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 7.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = variant === 'kohaku' ? 'rgba(255, 248, 236, 0.78)' : 'rgba(248, 214, 132, 0.78)';
  ctx.beginPath();
  ctx.ellipse(4, -7.5, 6.5, 3, -0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, 7.5, 6.5, 3, 0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = variant === 'kohaku' ? 'rgba(252, 240, 224, 0.86)' : 'rgba(245, 206, 118, 0.86)';
  ctx.beginPath();
  ctx.moveTo(-16, wag * 0.35);
  ctx.quadraticCurveTo(-24, -7 + tailWag * 0.6, -31, -8 + tailWag);
  ctx.quadraticCurveTo(-25, tailWag * 0.45, -31, 8 + tailWag);
  ctx.quadraticCurveTo(-24, 7 + tailWag * 0.6, -16, wag * 0.35);
  ctx.closePath();
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(20, 0, -20, 0);
  if (variant === 'kohaku') {
    bodyGrad.addColorStop(0, '#fcf7ed');
    bodyGrad.addColorStop(0.55, '#f6ebd8');
    bodyGrad.addColorStop(1, '#e6d6bc');
  } else {
    bodyGrad.addColorStop(0, '#fae096');
    bodyGrad.addColorStop(0.55, '#e8b658');
    bodyGrad.addColorStop(1, '#c98838');
  }

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.bezierCurveTo(15, -8.5, 0, -8.5 + wag * 0.25, -18, wag * 0.35);
  ctx.bezierCurveTo(0, 8.5 + wag * 0.25, 15, 8.5, 22, 0);
  ctx.closePath();
  ctx.fill();

  if (variant === 'kohaku') {
    ctx.fillStyle = '#c24d2c';
    ctx.beginPath();
    ctx.ellipse(10, -1, 6.2, 4.4, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-4, wag * 0.2 + 0.8, 5.2, 3.6, -0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(20, 32, 28, 0.72)';
  ctx.beginPath();
  ctx.arc(17.5, -3.2, 1.0, 0, Math.PI * 2);
  ctx.arc(17.5, 3.2, 1.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function FutureSection({
  roadmapProgress,
  onReturnToOpening,
  reducedMotion,
  paused = false,
  presentationStage = false,
}: FutureSectionProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const finaleRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapleLeftRef = useRef<HTMLDivElement>(null);
  const mapleRightRef = useRef<HTMLDivElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const p =
    reducedMotion || presentationStage ? 1 : Math.min(1, Math.max(0, roadmapProgress));
  const litCount = Math.max(1, Math.min(ROADMAP_MILESTONES.length, Math.round(1 + p * 4)));
  const activeMilestone = ROADMAP_MILESTONES[selectedIdx] ?? ROADMAP_MILESTONES[0];

  useEffect(() => {
    const host = finaleRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isVisible = presentationStage;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.04 },
    );
    observer.observe(host);

    const shimmerSprite = document.createElement('canvas');
    shimmerSprite.width = 160;
    shimmerSprite.height = 10;
    const sCtx = shimmerSprite.getContext('2d');
    if (sCtx) {
      const g = sCtx.createLinearGradient(0, 0, 160, 0);
      g.addColorStop(0, 'rgba(255, 232, 176, 0)');
      g.addColorStop(0.5, 'rgba(255, 234, 180, 1)');
      g.addColorStop(1, 'rgba(255, 232, 176, 0)');
      sCtx.fillStyle = g;
      sCtx.fillRect(0, 0, 160, 10);
    }

    const mistSprite = document.createElement('canvas');
    mistSprite.width = 256;
    mistSprite.height = 64;
    const mCtx = mistSprite.getContext('2d');
    if (mCtx) {
      const mg = mCtx.createRadialGradient(128, 32, 6, 128, 32, 124);
      mg.addColorStop(0, 'rgba(255, 245, 224, 0.92)');
      mg.addColorStop(0.5, 'rgba(248, 236, 212, 0.36)');
      mg.addColorStop(1, 'rgba(248, 236, 212, 0)');
      mCtx.fillStyle = mg;
      mCtx.fillRect(0, 0, 256, 64);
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

    const tick = () => {
      if ((!isVisible && !presentationStage) || pausedRef.current) {
        clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, 180);
        return;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!reducedMotionRef.current) {
        const t = performance.now() * 0.001;

        if (mapleLeftRef.current) {
          const lx = Math.sin(t * 0.9) * 3.5;
          const ly = Math.cos(t * 0.7) * 2.0;
          mapleLeftRef.current.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
        }
        if (mapleRightRef.current) {
          const rx = Math.cos(t * 0.85) * 3.5;
          const ry = Math.sin(t * 0.75) * 2.0;
          mapleRightRef.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        }

        ctx.save();
        for (let c = 0; c < 5; c++) {
          const speed = 0.006 + (c % 3) * 0.003;
          const cx = (((c * 0.24 + t * speed) % 1.35) - 0.18) * w;
          const cy = h * (0.08 + (c % 3) * 0.075);
          const cw = w * (0.28 + (c % 2) * 0.12);
          const ch = h * 0.09;
          ctx.globalAlpha = 0.12 + 0.04 * Math.sin(t * 0.4 + c);
          ctx.drawImage(mistSprite, cx, cy, cw, ch);
        }

        for (let m = 0; m < 6; m++) {
          const dir = m % 2 === 0 ? 1 : -1;
          const base = m * 0.19 + t * 0.009 * dir;
          const wrapped = ((base % 1.4) + 1.4) % 1.4 - 0.2;
          const mx = wrapped * w;
          const my = h * (0.37 + (m % 3) * 0.062) + Math.sin(t * 0.4 + m) * 5;
          const mw = w * (0.36 + (m % 2) * 0.14);
          const mh = h * 0.085;
          ctx.globalAlpha = 0.18 + 0.06 * Math.sin(t * 0.55 + m * 1.1);
          ctx.drawImage(mistSprite, mx, my, mw, mh);
        }

        ctx.globalCompositeOperation = 'screen';
        const pillarX = w * 0.695;
        for (let i = 0; i < 18; i++) {
          const frac = i / 18;
          const y = h * (0.54 + frac * 0.34);
          const waveX = Math.sin(t * 1.15 + i * 0.85) * (9 + frac * 18);
          const halfWidth = w * (0.042 + frac * 0.058);
          ctx.globalAlpha = 0.11 + 0.07 * Math.sin(t * 1.45 + i * 1.25);
          ctx.drawImage(
            shimmerSprite,
            pillarX + waveX - halfWidth,
            y,
            halfWidth * 2,
            2.6 + frac * 2.8,
          );
        }
        ctx.restore();

        for (let k = 0; k < LAKE_KOI.length; k++) {
          const koi = LAKE_KOI[k];
          const loop = (koi.baseX + t * koi.speed) % 1.22 - 0.11;
          const kx = loop * w;
          const ky =
            h * koi.baseY +
            Math.sin(t * 0.85 + koi.phase) * (h * koi.driftAmp) -
            loop * (h * 0.07);
          const dy =
            Math.cos(t * 0.85 + koi.phase) * (h * koi.driftAmp) * 0.85 - h * 0.07;
          const angle = Math.atan2(dy * 0.35, w * 0.25);

          const ripplePhase = (t * 0.45 + koi.phase) % 1;
          ctx.save();
          ctx.strokeStyle = `rgba(255, 240, 200, ${((1 - ripplePhase) * 0.22).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(
            kx - Math.cos(angle) * 14,
            ky - Math.sin(angle) * 14,
            10 + ripplePhase * 18,
            4 + ripplePhase * 7,
            angle,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
          ctx.restore();

          drawPainterlyKoi(
            ctx,
            kx,
            ky,
            angle,
            koi.scale * Math.min(1.1, w / 980 + 0.4),
            t + koi.phase,
            koi.variant,
          );
        }

        for (let i = 0; i < 16; i++) {
          const sx = ((i * 0.137 + t * 0.007 * ((i % 3) + 1)) % 1.0) * w;
          const sy = ((i * 0.219 + Math.sin(t * 0.5 + i) * 0.03) % 0.85) * h;
          ctx.globalAlpha = 0.2 + 0.14 * Math.sin(t * 1.2 + i * 1.7);
          ctx.fillStyle = '#fff0c8';
          ctx.beginPath();
          ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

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
    };
  }, [presentationStage]);

  return (
    <section
      id="chapter-future"
      aria-labelledby="sec7-heading"
      className="relative z-10 overflow-hidden bg-[#0a1f1c] text-[#f6f1e7]"
    >
      {!presentationStage && (
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-10 h-16 w-full"
          style={{
            background: 'linear-gradient(to bottom, rgba(4, 27, 25, 0) 0%, #0a1f1c 100%)',
          }}
        />
      )}

      {/* Part A: Clean Interactive Timeline (No Phase Cards) */}
      <div className="relative overflow-hidden">
        <AtmosphericBackground
          atmosphere="emerald-to-sunrise"
          reducedMotion={reducedMotion}
          paused={paused}
          forceActive={presentationStage}
        />

        <div
          className={`relative z-10 mx-auto w-full max-w-[1160px] px-6 sm:px-10 md:pl-14 ${
            presentationStage
              ? 'py-8 md:pr-14'
              : 'py-24 md:pr-24 lg:py-28'
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-editorial text-xs text-[#f5d08a]">
                07 · The Road Ahead · Future targets
              </p>
              <h2
                id="sec7-heading"
                className="font-display mt-3 text-[clamp(2.2rem,4.2vw,3.65rem)] font-normal italic leading-[1.08] text-[#faf6ee] pond-text-shadow [text-wrap:balance]"
              >
                Start small. Prove it. Grow.
              </h2>
              <p className="font-editorial mt-2.5 text-[15.5px] text-[#8ed6c6]">
                {MARKET_STRATEGY_STATEMENT}
              </p>
            </div>

            <p className="font-editorial text-xs italic text-[#efe8da]/85">
              {CLOSING_STATUS_STATEMENT}
            </p>
          </div>

          {/* Interactive 5-Milestone Horizon Timeline */}
          <div className="relative mt-10">
            <div
              aria-hidden="true"
              className="absolute left-0 right-0 top-3 hidden h-px bg-[#f6f1e7]/18 lg:block"
            />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-5">
              {ROADMAP_MILESTONES.map((milestone, idx) => {
                const isSelected = idx === selectedIdx;
                const isLit = idx < litCount || idx <= selectedIdx;
                return (
                  <button
                    key={milestone.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-pressed={isSelected}
                    className="group flex flex-col items-start text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d08a]/70"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`relative z-10 block h-6 w-6 rounded-full border transition-colors ${
                          isSelected
                            ? 'border-[#ffe5ad] bg-[#f5d08a]'
                            : isLit
                              ? 'border-[#f5d08a] bg-[#0a1f1c]'
                              : 'border-[#f6f1e7]/30 bg-[#0a1f1c]'
                        }`}
                      />
                      <span className="font-display text-xs tabular-nums text-[#f5d08a]/85 lg:hidden">
                        {milestone.step}
                      </span>
                    </div>

                    <span className="mt-4 hidden font-display text-xs tabular-nums text-[#f5d08a]/85 lg:inline">
                      {milestone.step}
                    </span>
                    <span
                      className={`font-editorial mt-2 text-[15px] leading-snug transition-colors ${
                        isSelected
                          ? 'text-[#faf6ee]'
                          : 'text-[#efe8da]/72 group-hover:text-[#faf6ee]'
                      }`}
                    >
                      {milestone.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Milestone Purpose & Expansion Condition */}
          <div
            aria-live="polite"
            className="mt-8 border-t border-[#f6f1e7]/14 pt-5"
          >
            <p className="font-display text-xl italic text-[#f5d08a] sm:text-2xl">
              {activeMilestone.purpose}
            </p>
            <p className="font-editorial mt-2 text-sm text-[#8ed6c6]/90">
              {EXPANSION_RULE_STATEMENT}
            </p>
          </div>
        </div>
      </div>

      {/* Part B: Preserved Sunset Lake Closing Scene */}
      <div
        ref={finaleRef}
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-[#1b2923] text-[#18241e] ${
          presentationStage ? 'min-h-[56vh] pb-24 pt-12' : 'min-h-[92vh] pb-24 pt-24'
        }`}
      >
        {!presentationStage && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28"
            style={{
              background: 'linear-gradient(to bottom, #0a1f1c 0%, rgba(10, 31, 28, 0) 100%)',
            }}
          />
        )}

        {!imgFailed && (
          <img
            src="/assets/aistudio/image_3b61e869.png"
            alt="Serene Japanese garden lake at golden sunrise with stone lantern, wooden pavilion, lotuses, and autumn maple leaves"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        <div
          ref={mapleLeftRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-56 w-80 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 72% 68% at 18% 12%, rgba(242, 132, 82, 0.14) 0%, transparent 72%)',
          }}
        />
        <div
          ref={mapleRightRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-56 w-80 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 72% 68% at 82% 12%, rgba(242, 132, 82, 0.14) 0%, transparent 72%)',
          }}
        />

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 44%, rgba(250, 238, 214, 0.72) 0%, rgba(250, 238, 214, 0.34) 55%, transparent 100%)',
          }}
        />

        <div className="relative z-20 mx-auto max-w-3xl px-6 text-center">
          <h3 className="font-display text-[clamp(2rem,4.1vw,3.45rem)] font-normal italic leading-[1.16] text-[#17241e] [text-wrap:balance]">
            <span className="block">Discover the problem.</span>
            <span className="block">Understand the demand.</span>
            <span className="block">Validate the opportunity.</span>
            <span className="block text-[#9c4527]">Build with evidence.</span>
          </h3>

          <div aria-hidden="true" className="mx-auto my-6 h-px w-16 bg-[#9c4527]" />

          <p className="font-display text-lg uppercase tracking-[0.22em] text-[#1f2f28] sm:text-xl">
            KOPI — Nobody asked. We investigated.
          </p>

          <button
            type="button"
            onClick={onReturnToOpening}
            className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#18241e]/25 bg-[#faf4e8]/90 px-6 py-2.5 font-display text-base italic text-[#18241e] transition-colors duration-200 hover:border-[#9c4527] hover:bg-[#faf4e8] hover:text-[#9c4527] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c4527]/70 cursor-pointer whitespace-nowrap"
          >
            <span>Return to the opening pond</span>
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </section>
  );
}
