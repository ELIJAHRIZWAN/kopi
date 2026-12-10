import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Compass,
  FlaskConical,
  GitBranch,
  Scale,
  Search,
  Users,
} from 'lucide-react';
import {
  CONTINUING_PROBLEM_EXAMPLE,
  CONTINUING_PROBLEM_NOTE,
  DISCOVERY_STAGES,
  type DiscoveryStageId,
} from '../presentation/chapters';

interface HowKopiWorksSectionProps {
  flowProgress: number;
  reducedMotion: boolean;
  presentationStage?: boolean;
}

const STAGE_ICONS: Record<DiscoveryStageId, typeof Compass> = {
  discover: Compass,
  investigate: Search,
  evaluate: Scale,
  connect: Users,
  validate: FlaskConical,
  decide: GitBranch,
};

function StageMetaphorIllustration({
  stageId,
  flowProgress,
  reducedMotion,
}: {
  stageId: DiscoveryStageId;
  flowProgress: number;
  reducedMotion: boolean;
}) {
  const glowOpacity = (0.35 + flowProgress * 0.45).toFixed(2);

  switch (stageId) {
    case 'discover':
      return (
        <svg
          viewBox="0 0 760 250"
          role="img"
          aria-label="Scattered inventory observations emerging gently from water currents"
          className="h-auto w-full select-none overflow-visible"
        >
          {/* Gentle water surface ripples */}
          <path
            d="M 40 198 Q 210 176 380 198 T 720 194"
            fill="none"
            stroke="#8ed6c6"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <path
            d="M 80 218 Q 240 202 410 218 T 690 214"
            fill="none"
            stroke="#f5d08a"
            strokeOpacity="0.22"
            strokeWidth="1"
          />

          {/* Scattered observations emerging upward from water */}
          {[
            { x: 135, y: 140, r: 10, label: 'Mismatched stock records' },
            { x: 295, y: 88, r: 11, label: 'Manual reconciling' },
            { x: 465, y: 132, r: 12, label: 'Time-consuming stock checks' },
            { x: 625, y: 92, r: 10, label: 'Repeated inventory errors' },
          ].map((obs, idx) => (
            <g key={obs.label}>
              <line
                x1={obs.x}
                y1={202}
                x2={obs.x}
                y2={obs.y + obs.r + 6}
                stroke="#f5d08a"
                strokeOpacity="0.28"
                strokeDasharray="3 4"
              />
              <circle
                cx={obs.x}
                cy={obs.y}
                r={obs.r + 12}
                fill="#f5d08a"
                fillOpacity={idx === 2 ? '0.14' : '0.07'}
              />
              <circle
                cx={obs.x}
                cy={obs.y}
                r={obs.r}
                fill="#06221e"
                stroke={idx % 2 === 0 ? '#f5d08a' : '#8ed6c6'}
                strokeWidth="1.4"
              />
              <text
                x={obs.x}
                y={obs.y - obs.r - 12}
                textAnchor="middle"
                fill="#efe8da"
                fillOpacity="0.82"
                fontSize="12"
                fontFamily="Newsreader, Georgia, serif"
                fontStyle="italic"
              >
                {obs.label}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'investigate':
      return (
        <svg
          viewBox="0 0 760 250"
          role="img"
          aria-label="Scattered observations connecting into a clear pattern around a wholesale warehouse"
          className="h-auto w-full select-none overflow-visible"
        >
          {/* Connecting golden threads converging into central pattern */}
          {[
            { x: 150, y: 66 },
            { x: 175, y: 184 },
            { x: 610, y: 66 },
            { x: 585, y: 184 },
          ].map((pt, i) => (
            <g key={i}>
              <path
                d={`M ${pt.x} ${pt.y} Q 380 ${pt.y < 125 ? 105 : 145} 380 125`}
                fill="none"
                stroke="#f5d08a"
                strokeOpacity="0.58"
                strokeWidth="1.4"
              />
              <circle cx={pt.x} cy={pt.y} r="6" fill="#06221e" stroke="#8ed6c6" strokeWidth="1.3" />
            </g>
          ))}

          {/* Central Wholesale Pattern Emblem */}
          <circle
            cx="380"
            cy="125"
            r="68"
            fill="#041d1a"
            fillOpacity="0.72"
            stroke="#f5d08a"
            strokeOpacity={glowOpacity}
            strokeWidth="1.5"
          />
          {/* Minimal Japanese architectural warehouse roof & shelves */}
          <path
            d="M 332 120 L 380 88 L 428 120 M 342 120 V 162 H 418 V 120"
            fill="none"
            stroke="#faf6ee"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M 358 136 H 402 M 358 149 H 394"
            stroke="#f5d08a"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <text
            x="380"
            y="214"
            textAnchor="middle"
            fill="#f5d08a"
            fontSize="13.5"
            fontFamily="Newsreader, Georgia, serif"
            fontStyle="italic"
          >
            Repeated across daily warehouse &amp; billing handoffs
          </text>
        </svg>
      );

    case 'evaluate':
      return (
        <svg
          viewBox="0 0 760 250"
          role="img"
          aria-label="An organised opportunity dossier weighing existing workarounds and commercial potential"
          className="h-auto w-full select-none overflow-visible"
        >
          {/* Serene Japanese Unrolled Dossier Scroll */}
          <rect
            x="170"
            y="34"
            width="420"
            height="182"
            rx="10"
            fill="#041c19"
            fillOpacity="0.82"
            stroke="#f5d08a"
            strokeOpacity="0.52"
            strokeWidth="1.4"
          />
          <line x1="156" y1="34" x2="156" y2="216" stroke="#f5d08a" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="604" y1="34" x2="604" y2="216" stroke="#f5d08a" strokeWidth="2.5" strokeLinecap="round" />

          <text
            x="204"
            y="68"
            fill="#f5d08a"
            fontSize="13"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
          >
            Opportunity Dossier · Wholesale Inventory
          </text>
          <line x1="204" y1="80" x2="556" y2="80" stroke="#f6f1e7" strokeOpacity="0.16" />

          {/* Two balanced columns inside scroll: Current Workaround vs Viability */}
          <text x="204" y="108" fill="#8ed6c6" fontSize="12" fontFamily="Newsreader, Georgia, serif">
            Current workaround
          </text>
          <text x="204" y="130" fill="#efe8da" fontSize="13" fontFamily="Newsreader, Georgia, serif">
            Manual evening ledger cross-checks
          </text>
          <text x="204" y="152" fill="#efe8da" fillOpacity="0.72" fontSize="12" fontFamily="Newsreader, Georgia, serif">
            High reluctance to replace billing tools
          </text>

          <line x1="392" y1="94" x2="392" y2="190" stroke="#f6f1e7" strokeOpacity="0.14" />

          <text x="414" y="108" fill="#f5d08a" fontSize="12" fontFamily="Newsreader, Georgia, serif">
            Questions to test
          </text>
          <text x="414" y="130" fill="#efe8da" fontSize="13" fontFamily="Newsreader, Georgia, serif">
            Sidecar mismatch check?
          </text>
          <text x="414" y="152" fill="#efe8da" fillOpacity="0.72" fontSize="12" fontFamily="Newsreader, Georgia, serif">
            Clear budget &amp; urgency?
          </text>
        </svg>
      );

    case 'connect':
      return (
        <svg
          viewBox="0 0 760 250"
          role="img"
          aria-label="Three independent wholesale businesses joining together through consent"
          className="h-auto w-full select-none overflow-visible"
        >
          {/* Consenting Aura Circle */}
          <circle
            cx="380"
            cy="126"
            r="88"
            fill="none"
            stroke="#8ed6c6"
            strokeOpacity="0.28"
            strokeDasharray="4 6"
          />
          <circle cx="380" cy="126" r="28" fill="#062621" stroke="#f5d08a" strokeWidth="1.5" />
          <text
            x="380"
            y="130"
            textAnchor="middle"
            fill="#f5d08a"
            fontSize="12"
            fontFamily="Cormorant Garamond, Georgia, serif"
            letterSpacing="1.6"
          >
            KOPI
          </text>

          {[
            { x: 200, y: 126, name: 'Distributor A' },
            { x: 380, y: 40, name: 'Distributor B' },
            { x: 560, y: 126, name: 'Distributor C' },
          ].map((biz) => (
            <g key={biz.name}>
              <line
                x1={biz.x}
                y1={biz.y}
                x2="380"
                y2="126"
                stroke="#8ed6c6"
                strokeOpacity="0.58"
                strokeWidth="1.3"
              />
              {/* Minimal Storefront Glyph */}
              <rect
                x={biz.x - 24}
                y={biz.y - 18}
                width="48"
                height="36"
                rx="6"
                fill="#041c19"
                stroke="#8ed6c6"
                strokeWidth="1.3"
              />
              <path
                d={`M ${biz.x - 16} ${biz.y - 3} H ${biz.x + 16} M ${biz.x - 10} ${biz.y + 6} H ${biz.x + 10}`}
                stroke="#faf6ee"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <text
                x={biz.x}
                y={biz.y + 34}
                textAnchor="middle"
                fill="#efe8da"
                fontSize="12"
                fontFamily="Newsreader, Georgia, serif"
                fontStyle="italic"
              >
                {biz.name}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'validate':
      return (
        <svg
          viewBox="0 0 760 250"
          role="img"
          aria-label="A founder testing a solution and pricing directly with a wholesale business owner"
          className="h-auto w-full select-none overflow-visible"
        >
          {/* Left: Founder */}
          <circle cx="235" cy="94" r="14" fill="none" stroke="#f5d08a" strokeWidth="1.5" />
          <path
            d="M 208 154 C 208 128, 220 118, 235 118 C 250 118, 262 128, 262 154"
            fill="none"
            stroke="#f5d08a"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <text
            x="235"
            y="182"
            textAnchor="middle"
            fill="#f5d08a"
            fontSize="13.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
          >
            Founder
          </text>

          {/* Center: Shared Prototype & Offer Scope */}
          <rect
            x="315"
            y="84"
            width="130"
            height="76"
            rx="6"
            fill="#041c19"
            stroke="#f5d08a"
            strokeOpacity="0.72"
            strokeWidth="1.4"
          />
          <line x1="335" y1="108" x2="425" y2="108" stroke="#f5d08a" strokeWidth="1.4" />
          <line x1="335" y1="126" x2="410" y2="126" stroke="#8ed6c6" strokeOpacity="0.85" strokeWidth="1.2" />
          <text
            x="380"
            y="148"
            textAnchor="middle"
            fill="#efe8da"
            fontSize="11.5"
            fontFamily="Newsreader, Georgia, serif"
            fontStyle="italic"
          >
            Scope &amp; price test
          </text>

          {/* Right: Potential Customer */}
          <circle cx="525" cy="94" r="14" fill="none" stroke="#8ed6c6" strokeWidth="1.5" />
          <path
            d="M 498 154 C 498 128, 510 118, 525 118 C 540 118, 552 128, 552 154"
            fill="none"
            stroke="#8ed6c6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <text
            x="525"
            y="182"
            textAnchor="middle"
            fill="#8ed6c6"
            fontSize="13.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
          >
            Distributor
          </text>

          <line x1="268" y1="122" x2="310" y2="122" stroke="#f5d08a" strokeOpacity="0.65" strokeDasharray="3 4" />
          <line x1="450" y1="122" x2="492" y2="122" stroke="#8ed6c6" strokeOpacity="0.65" strokeDasharray="3 4" />
        </svg>
      );

    case 'decide':
      return (
        <svg
          viewBox="0 0 760 250"
          role="img"
          aria-label="Three branching river paths representing Build, Pivot, or Stop"
          className="h-auto w-full select-none overflow-visible"
        >
          {/* Evidence Origin Stone */}
          <line
            x1="90"
            y1="125"
            x2="255"
            y2="125"
            stroke="#f5d08a"
            strokeWidth="2"
            strokeOpacity="0.85"
          />
          <circle cx="255" cy="125" r="10" fill="#f5d08a" />

          {/* Branch 1: Build */}
          <path
            d="M 255 125 C 345 125, 395 56, 560 56"
            fill="none"
            stroke="#f5d08a"
            strokeWidth="2.1"
            style={{ transition: reducedMotion ? 'none' : 'opacity 300ms ease' }}
          />
          <circle cx="560" cy="56" r="7" fill="#f5d08a" />
          <text
            x="582"
            y="61"
            fill="#faf6ee"
            fontSize="20"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
          >
            Build — validated demand
          </text>

          {/* Branch 2: Pivot */}
          <path
            d="M 255 125 L 560 125"
            fill="none"
            stroke="#8ed6c6"
            strokeWidth="1.6"
          />
          <circle cx="560" cy="125" r="6" fill="#8ed6c6" />
          <text
            x="582"
            y="130"
            fill="#8ed6c6"
            fontSize="19"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
          >
            Pivot — refine offer or buyer
          </text>

          {/* Branch 3: Stop */}
          <path
            d="M 255 125 C 345 125, 395 194, 560 194"
            fill="none"
            stroke="#efe8da"
            strokeOpacity="0.48"
            strokeWidth="1.4"
            strokeDasharray="5 5"
          />
          <circle cx="560" cy="194" r="5" fill="#06221e" stroke="#efe8da" strokeOpacity="0.7" strokeWidth="1.3" />
          <text
            x="582"
            y="199"
            fill="#efe8da"
            fillOpacity="0.82"
            fontSize="19"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
          >
            Stop — save months before building
          </text>
        </svg>
      );
  }
}

export function HowKopiWorksSection({
  flowProgress,
  reducedMotion,
  presentationStage = false,
}: HowKopiWorksSectionProps) {
  const [manualStageId, setManualStageId] = useState<DiscoveryStageId | null>(null);
  const stageVisualRef = useRef<HTMLDivElement>(null);

  const clampedProgress = Math.min(1, Math.max(0, flowProgress));
  const scrollStageIdx = Math.min(
    DISCOVERY_STAGES.length - 1,
    Math.max(0, Math.floor(clampedProgress * (DISCOVERY_STAGES.length - 0.01))),
  );

  const activeStageIdx = manualStageId
    ? DISCOVERY_STAGES.findIndex((s) => s.id === manualStageId)
    : presentationStage
      ? 0
      : scrollStageIdx;

  const activeStage = DISCOVERY_STAGES[Math.max(0, activeStageIdx)] ?? DISCOVERY_STAGES[0];
  const progressFraction = (activeStageIdx + 1) / DISCOVERY_STAGES.length;

  useEffect(() => {
    if (reducedMotion || !stageVisualRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        stageVisualRef.current,
        { opacity: 0.32, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    }, stageVisualRef);
    return () => ctx.revert();
  }, [activeStage.id, reducedMotion]);

  return (
    <section
      id="chapter-how-it-works"
      aria-labelledby="sec3-heading"
      className={`relative z-10 mx-auto flex max-w-[1140px] flex-col justify-center px-6 text-[#f6f1e7] sm:px-10 md:pl-14 ${
        presentationStage
          ? 'min-h-screen py-8 pb-24 md:pr-14'
          : 'min-h-[115vh] py-28 md:pr-24 lg:py-32'
      }`}
    >
      {/* Headline + Continuing Example */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-editorial text-xs text-[#e6c47e]/90 pond-text-shadow">
          03 · How Kopi Works
        </p>
        <h2
          id="sec3-heading"
          className="font-display mt-2.5 text-[clamp(2.2rem,4.2vw,3.65rem)] font-normal italic leading-[1.08] text-[#faf6ee] pond-text-shadow [text-wrap:balance]"
        >
          From a problem to a business.
        </h2>
        <p className="font-editorial mt-3 text-[15.5px] text-[#efe8da]/90 pond-text-shadow">
          An illustrative example:{' '}
          <span className="italic text-[#f5d08a]">{CONTINUING_PROBLEM_EXAMPLE}</span>
        </p>
        <p className="font-editorial mt-1 text-xs italic text-[#8ed6c6]/85 pond-text-shadow">
          {CONTINUING_PROBLEM_NOTE}
        </p>
      </div>

      {/* Large Immersive Central Metaphor Illustration */}
      <div
        id="discovery-visualization-stage"
        ref={stageVisualRef}
        className="mx-auto mt-8 w-full max-w-4xl"
      >
        <StageMetaphorIllustration
          stageId={activeStage.id}
          flowProgress={progressFraction}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Accompanying One-Sentence Explanation */}
      <div aria-live="polite" className="mx-auto mt-3 max-w-2xl text-center">
        <p className="font-display text-2xl italic text-[#faf6ee] sm:text-[28px] pond-text-shadow">
          {activeStage.label} —{' '}
          <span className="text-[#f5d08a]">{activeStage.explanation}</span>
        </p>
        <p className="font-editorial mt-1.5 text-[14.5px] text-[#efe8da]/85 pond-text-shadow">
          {activeStage.wholesaleMoment}
        </p>
      </div>

      {/* Six-Stage Navigation Underneath with Flowing Golden Current */}
      <div className="mx-auto mt-8 w-full max-w-4xl">
        {/* Flowing golden current track */}
        <div
          aria-hidden="true"
          className="relative mb-4 h-px w-full bg-[#f6f1e7]/16"
        >
          <div
            className="h-full bg-gradient-to-r from-[#f5d08a]/50 via-[#ffe5ad] to-[#f5d08a] transition-all duration-300"
            style={{ width: `${Math.round(progressFraction * 100)}%` }}
          />
        </div>

        <nav
          aria-label="Six stages of how Kopi works"
          className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3"
        >
          {DISCOVERY_STAGES.map((stage, idx) => {
            const Icon = STAGE_ICONS[stage.id];
            const isActive = stage.id === activeStage.id;
            const isReached = idx <= activeStageIdx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setManualStageId(stage.id)}
                aria-pressed={isActive}
                className={`group flex min-h-[48px] flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d08a]/75 ${
                  isActive
                    ? 'text-[#f5d08a]'
                    : isReached
                      ? 'text-[#faf6ee]/88 hover:text-[#f5d08a]'
                      : 'text-[#efe8da]/55 hover:text-[#faf6ee]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isActive ? 'scale-110 text-[#f5d08a]' : 'group-hover:scale-105'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-display text-base italic whitespace-nowrap">
                  {stage.label}
                </span>
              </button>
            );
          })}
        </nav>

        {!presentationStage && manualStageId !== null && (
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => setManualStageId(null)}
              className="font-editorial text-xs text-[#8ed6c6] underline underline-offset-4 hover:text-[#f5d08a] cursor-pointer"
            >
              Follow scroll
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
