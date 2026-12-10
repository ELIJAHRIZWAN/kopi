import { useEffect, useRef } from 'react';

interface HeroLockupProps {
  onBeginJourney: () => void;
  reducedMotion?: boolean;
}

function BlossomEmblem() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-[#f6f1e7]/90 drop-shadow-[0_1px_6px_rgba(3,18,16,0.65)]"
    >
      <path
        d="M12 2.5C13.3 5.2 14.5 7.2 12 10.2C9.5 7.2 10.7 5.2 12 2.5Z"
        fill="currentColor"
      />
      <path
        d="M21 9.1C18.8 11.2 17.2 12.8 13.7 11.4C15.9 8.2 18.1 8.5 21 9.1Z"
        fill="currentColor"
      />
      <path
        d="M17.6 19.8C15.1 18.2 13.3 17.1 13.1 13.3C16.7 14.4 17.3 16.8 17.6 19.8Z"
        fill="currentColor"
      />
      <path
        d="M6.4 19.8C6.7 16.8 7.3 14.4 10.9 13.3C10.7 17.1 8.9 18.2 6.4 19.8Z"
        fill="currentColor"
      />
      <path
        d="M3 9.1C5.9 8.5 8.1 8.2 10.3 11.4C6.8 12.8 5.2 11.2 3 9.1Z"
        fill="currentColor"
      />
      <circle cx="12" cy="12" r="1.5" fill="#06201d" />
    </svg>
  );
}

export function HeroLockup({ onBeginJourney, reducedMotion = false }: HeroLockupProps) {
  const depthLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    const el = depthLayerRef.current;
    if (!el) return;

    let rafId = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const onMove = (e: PointerEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      tx = (e.clientX / w - 0.5) * -9;
      ty = (e.clientY / h - 0.5) * -7;
    };

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div className="pointer-events-none relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-6 py-20 text-center">
      <div
        ref={depthLayerRef}
        className="pond-scrim flex max-w-2xl flex-col items-center rounded-full px-8 py-12 will-change-transform sm:px-16 sm:py-14"
      >
        <div
          data-hero-item
          className="font-display text-[clamp(2.55rem,5.2vw,4.4rem)] font-normal uppercase leading-none tracking-[0.30em] pl-[0.30em] text-[#f7f2e8] pond-text-shadow"
        >
          KOPI
        </div>

        <div
          data-hero-item
          aria-hidden="true"
          className="my-5 flex w-44 items-center justify-center gap-3.5 sm:my-6 sm:w-56"
        >
          <span
            className="h-px flex-1"
            style={{
              background:
                'linear-gradient(to right, rgba(246, 241, 231, 0), rgba(246, 241, 231, 0.52))',
            }}
          />
          <BlossomEmblem />
          <span
            className="h-px flex-1"
            style={{
              background:
                'linear-gradient(to left, rgba(246, 241, 231, 0), rgba(246, 241, 231, 0.52))',
            }}
          />
        </div>

        <h1
          data-hero-item
          className="font-display max-w-xl text-[clamp(2.25rem,4.3vw,3.75rem)] font-normal italic leading-[1.10] tracking-[-0.01em] text-[#faf6ee] pond-text-shadow [text-wrap:balance]"
        >
          <span className="block">Nobody asked.</span>
          <span className="block">We investigated.</span>
        </h1>

        <p
          data-hero-item
          className="font-display mt-5 max-w-xl text-[clamp(1.1rem,1.55vw,1.35rem)] font-normal leading-snug text-[#f5d08a] pond-text-shadow [text-wrap:balance]"
        >
          Find real problems. Meet potential customers. Build with evidence.
        </p>

        <p
          data-hero-item
          className="font-editorial mt-3 max-w-md text-[14.5px] font-normal leading-[1.55] text-[#efe8da]/88 pond-text-shadow [text-wrap:balance]"
        >
          Business Opportunity Intelligence &amp; Demand Validation.
        </p>

        <button
          data-hero-item
          type="button"
          onClick={onBeginJourney}
          className="pointer-events-auto group mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 font-display text-[1.15rem] italic tracking-[0.02em] text-[#f7f2e8] transition-colors duration-200 hover:text-[#f5d08a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d08a]/75 sm:mt-9 sm:text-[1.24rem] cursor-pointer pond-text-shadow whitespace-nowrap shrink-0"
        >
          <span>Begin the journey</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-y-0.5"
          >
            ↓
          </span>
        </button>
      </div>
    </div>
  );
}
