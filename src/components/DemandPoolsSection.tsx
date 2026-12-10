import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  DEMAND_POOL_BUSINESS_CONTROL,
  DEMAND_POOL_CONSENT_NOTE,
  DEMAND_POOL_EXAMPLE,
  DEMAND_POOL_FLOW_STEPS,
  DEMAND_POOL_MESSAGE,
  EVIDENCE_LADDER_RUNGS,
  ILLUSTRATIVE_BUSINESSES,
} from '../presentation/chapters';
import { AtmosphericBackground } from './AtmosphericBackground';

interface DemandPoolsSectionProps {
  ladderProgress: number;
  reducedMotion: boolean;
  paused?: boolean;
  presentationStage?: boolean;
}

function BusinessArchitecturalGlyph({ index }: { index: number }) {
  if (index === 0) {
    // Storefront awning silhouette
    return (
      <g>
        <path d="M -18 -6 L 18 -6 L 21 2 H -21 Z" fill="#0d352e" stroke="#8ed6c6" strokeWidth="1.2" />
        <rect x="-16" y="2" width="32" height="17" fill="#06221e" stroke="#8ed6c6" strokeWidth="1.2" />
        <rect x="-5" y="7" width="10" height="12" fill="none" stroke="#f5d08a" strokeWidth="1" />
      </g>
    );
  }
  if (index === 1) {
    // Pitched wholesale warehouse / godown
    return (
      <g>
        <path d="M -21 0 L 0 -13 L 21 0 V 18 H -21 Z" fill="#06221e" stroke="#8ed6c6" strokeWidth="1.2" strokeLinejoin="round" />
        <line x1="-11" y1="7" x2="11" y2="7" stroke="#f5d08a" strokeWidth="1.1" />
        <line x1="-11" y1="12" x2="11" y2="12" stroke="#8ed6c6" strokeOpacity="0.65" strokeWidth="1.1" />
      </g>
    );
  }
  // Trade supply house with stacked crates & owner doorway
  return (
    <g>
      <rect x="-19" y="-10" width="38" height="28" rx="2" fill="#06221e" stroke="#8ed6c6" strokeWidth="1.2" />
      <line x1="-19" y1="-2" x2="19" y2="-2" stroke="#8ed6c6" strokeOpacity="0.55" strokeWidth="1" />
      <rect x="-11" y="4" width="9" height="9" fill="none" stroke="#f5d08a" strokeWidth="1" />
      <rect x="3" y="4" width="9" height="9" fill="none" stroke="#8ed6c6" strokeWidth="1" />
    </g>
  );
}

export function DemandPoolsSection({
  ladderProgress,
  reducedMotion,
  paused = false,
  presentationStage = false,
}: DemandPoolsSectionProps) {
  const [manualStoryIdx, setManualStoryIdx] = useState<number | null>(null);
  const [selectedRung, setSelectedRung] = useState<number | null>(null);

  const effectiveScroll =
    reducedMotion || presentationStage ? 1 : Math.min(1, Math.max(0, ladderProgress));

  const scrollStoryIdx =
    effectiveScroll < 0.28 ? 0 : effectiveScroll < 0.58 ? 1 : 2;
  const activeStageIdx =
    manualStoryIdx !== null ? manualStoryIdx : presentationStage ? 0 : scrollStoryIdx;

  const activeStage =
    DEMAND_POOL_FLOW_STEPS[activeStageIdx] ?? DEMAND_POOL_FLOW_STEPS[0];

  const poolFormed = activeStageIdx >= 1;
  const founderConnected = activeStageIdx >= 2;

  const scrollLevel = Math.max(1, Math.min(7, Math.round(1 + effectiveScroll * 6)));
  const activeLevel = selectedRung ?? (presentationStage ? 3 : scrollLevel);
  const activeRung =
    EVIDENCE_LADDER_RUNGS.find((r) => r.level === activeLevel) ?? EVIDENCE_LADDER_RUNGS[0];

  const bizCoords = [
    { x: 112, y: 66 },
    { x: 112, y: 170 },
    { x: 112, y: 274 },
  ];

  const goPrevStage = () =>
    setManualStoryIdx((prev) => Math.max(0, (prev ?? activeStageIdx) - 1));
  const goNextStage = () =>
    setManualStoryIdx((prev) =>
      Math.min(DEMAND_POOL_FLOW_STEPS.length - 1, (prev ?? activeStageIdx) + 1),
    );

  return (
    <section
      id="chapter-demand-pools"
      aria-labelledby="sec5-heading"
      className={`relative z-10 overflow-hidden bg-transparent text-[#f6f1e7] ${
        presentationStage ? 'flex min-h-screen flex-col justify-center' : ''
      }`}
    >
      <AtmosphericBackground
        atmosphere="emerald-ripples"
        reducedMotion={reducedMotion}
        paused={paused}
        forceActive={presentationStage}
      />

      <div
        className={`relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-10 md:pl-14 ${
          presentationStage
            ? 'py-5 pb-28 sm:pb-32 md:pr-14'
            : 'py-28 md:pr-24 lg:py-32'
        }`}
      >
        {/* Header */}
        <div className="max-w-3xl">
          <p className="font-editorial text-xs text-[#8ed6c6] pond-text-shadow">
            05 · Demand Pools
          </p>
          <h2
            id="sec5-heading"
            className={`font-display mt-2 font-normal italic leading-[1.08] text-[#faf6ee] pond-text-shadow [text-wrap:balance] ${
              presentationStage
                ? 'text-[clamp(1.95rem,3.6vw,3.1rem)]'
                : 'text-[clamp(2.2rem,4.2vw,3.65rem)]'
            }`}
          >
            Your first potential customers, before your first product.
          </h2>
          <p className="font-editorial mt-2 text-[14.5px] text-[#efe8da]/90 pond-text-shadow">
            Hypothetical example:{' '}
            <span className="italic text-[#f5d08a]">{DEMAND_POOL_EXAMPLE}</span>
          </p>
          <p className="font-editorial mt-1.5 text-[14px] leading-relaxed text-[#8ed6c6] pond-text-shadow">
            {DEMAND_POOL_BUSINESS_CONTROL}
          </p>
        </div>

        {/* Flagship 3-Stage Animated Human Story */}
        <div className={presentationStage ? 'mt-4' : 'mt-8'}>
          <svg
            viewBox="0 0 980 340"
            role="img"
            aria-label="Three hypothetical wholesale businesses connecting through Kopi into a verified and consented Demand Pool joined by a founder"
            className={`w-full select-none overflow-visible ${
              presentationStage ? 'mx-auto max-h-[225px]' : 'h-auto'
            }`}
          >
            <defs>
              <radialGradient id="demandPoolGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#8ed6c6" stopOpacity="0.28" />
                <stop offset="60%" stopColor="#f5d08a" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#041b19" stopOpacity="0" />
              </radialGradient>
            </defs>

            <text
              x="92"
              y="22"
              fill="#f5d08a"
              fillOpacity="0.82"
              fontSize="11.5"
              fontFamily="Newsreader, Georgia, serif"
              fontStyle="italic"
            >
              Hypothetical business statements (illustrative)
            </text>

            {/* Water ripple rings reacting softly around the Demand Pool formation */}
            {[68, 96, 126].map((r, idx) => (
              <circle
                key={r}
                cx="490"
                cy="170"
                r={poolFormed ? r : r * 0.65}
                fill="none"
                stroke="#8ed6c6"
                strokeOpacity={poolFormed ? 0.24 - idx * 0.06 : 0.06}
                strokeDasharray="4 6"
                style={{ transition: reducedMotion ? 'none' : 'all 600ms ease-out' }}
              />
            ))}

            {/* Stage 1 & 2: Three Hypothetical Wholesale Businesses */}
            {ILLUSTRATIVE_BUSINESSES.map((biz, idx) => {
              const pos = bizCoords[idx];
              const curveControlY = idx === 0 ? 96 : idx === 1 ? 170 : 244;
              return (
                <g key={biz.id}>
                  {/* Organic filament connecting business to Kopi Demand Pool in Stage 2+ */}
                  <path
                    d={`M ${pos.x + 28} ${pos.y} Q 295 ${curveControlY} 436 170`}
                    fill="none"
                    stroke={poolFormed ? '#f5d08a' : '#8ed6c6'}
                    strokeWidth={poolFormed ? 1.8 : 1}
                    strokeOpacity={poolFormed ? 0.78 : 0.16}
                    strokeDasharray={poolFormed ? 'none' : '4 5'}
                    style={{ transition: reducedMotion ? 'none' : 'all 550ms ease-out' }}
                  />

                  <g transform={`translate(${pos.x}, ${pos.y})`}>
                    <BusinessArchitecturalGlyph index={idx} />
                  </g>

                  <text
                    x={pos.x + 34}
                    y={pos.y - 10}
                    fill="#faf6ee"
                    fontSize="14"
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    fontStyle="italic"
                  >
                    {biz.name}
                  </text>
                  <text
                    x={pos.x + 34}
                    y={pos.y + 10}
                    fill={poolFormed ? '#8ed6c6' : '#f5d08a'}
                    fontSize="13"
                    fontFamily="Newsreader, Georgia, serif"
                    fontStyle="italic"
                  >
                    {biz.quote}
                  </text>
                </g>
              );
            })}

            {/* Center: Kopi Demand Pool (Verification & Consent) */}
            <g
              style={{
                opacity: poolFormed ? 1 : 0.36,
                transition: reducedMotion ? 'none' : 'opacity 450ms ease',
              }}
            >
              <circle cx="490" cy="170" r="64" fill="url(#demandPoolGlow)" />
              <circle
                cx="490"
                cy="170"
                r="50"
                fill="#072722"
                stroke={poolFormed ? '#f5d08a' : '#8ed6c6'}
                strokeWidth={poolFormed ? 1.8 : 1.1}
              />
              <text
                x="490"
                y="163"
                textAnchor="middle"
                fill="#faf6ee"
                fontSize="17"
                fontFamily="Cormorant Garamond, Georgia, serif"
                fontStyle="italic"
              >
                Demand Pool
              </text>
              <text
                x="490"
                y="184"
                textAnchor="middle"
                fill="#8ed6c6"
                fontSize="10.5"
                fontFamily="Newsreader, Georgia, serif"
                fontStyle="italic"
              >
                {poolFormed ? 'Verified · Consent' : 'Awaiting pool'}
              </text>
            </g>

            {/* Stage 3: Consent-based Golden Bridge -> Founder + Outcomes */}
            <g
              style={{
                opacity: founderConnected ? 1 : 0.22,
                transform: reducedMotion
                  ? 'none'
                  : `translate3d(${founderConnected ? 0 : 18}px, 0, 0)`,
                transition: reducedMotion ? 'none' : 'all 550ms ease-out',
              }}
            >
              <line
                x1="542"
                y1="170"
                x2="695"
                y2="170"
                stroke="#f5d08a"
                strokeWidth={founderConnected ? 2.2 : 1}
                strokeDasharray={founderConnected ? 'none' : '4 5'}
              />

              <text
                x="618"
                y="156"
                textAnchor="middle"
                fill="#f5d08a"
                fontSize="11.5"
                fontFamily="Newsreader, Georgia, serif"
                fontStyle="italic"
              >
                Consent-based match
              </text>

              {/* Founder Silhouette */}
              <circle cx="728" cy="148" r="14" fill="#06221e" stroke="#f5d08a" strokeWidth="1.6" />
              <path
                d="M 704 198 C 704 176, 715 168, 728 168 C 741 168, 752 176, 752 198"
                fill="#06221e"
                stroke="#f5d08a"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <text
                x="728"
                y="222"
                textAnchor="middle"
                fill="#f5d08a"
                fontSize="16"
                fontFamily="Cormorant Garamond, Georgia, serif"
                fontStyle="italic"
              >
                Founder
              </text>

              {/* Three Opportunity Branches */}
              {[
                { y: 102, label: 'Customer interviews' },
                { y: 170, label: 'Prototype testing' },
                { y: 238, label: 'Pricing experiments' },
              ].map((branch) => (
                <g key={branch.label}>
                  <path
                    d={`M 756 170 Q 790 ${branch.y} 816 ${branch.y}`}
                    fill="none"
                    stroke="#8ed6c6"
                    strokeOpacity="0.6"
                    strokeWidth="1.3"
                  />
                  <circle cx="816" cy={branch.y} r="4" fill="#f5d08a" />
                  <text
                    x="828"
                    y={branch.y + 4}
                    fill="#faf6ee"
                    fontSize="13.5"
                    fontFamily="Newsreader, Georgia, serif"
                  >
                    {branch.label}
                  </text>
                </g>
              ))}
            </g>
          </svg>

          {/* Single Unified Interactive Story Control */}
          <div
            className={`flex flex-col gap-3 border-t border-[#f6f1e7]/16 md:flex-row md:items-center md:justify-between ${
              presentationStage ? 'mt-2 pt-3' : 'mt-4 pt-5'
            }`}
          >
            <div aria-live="polite" className="max-w-2xl">
              <p className="font-display text-xl italic text-[#f5d08a] sm:text-2xl">
                {activeStage.stageNumber} · {activeStage.title}
              </p>
              <p className="font-editorial mt-1 text-[14px] leading-relaxed text-[#efe8da]/90">
                {activeStage.summary}{' '}
                <span className="text-[#8ed6c6]">{DEMAND_POOL_CONSENT_NOTE}</span>
              </p>
            </div>

            <div
              role="group"
              aria-label="Advance or reverse Demand Pool story"
              className="inline-flex items-center gap-1 self-start rounded-full border border-[#f6f1e7]/20 bg-[#041917]/80 p-1 md:self-center shrink-0"
            >
              <button
                type="button"
                onClick={goPrevStage}
                disabled={activeStageIdx === 0}
                aria-label="Previous story stage"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#faf6ee] transition-colors hover:bg-[#f6f1e7]/10 disabled:opacity-30 cursor-pointer disabled:cursor-default"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {DEMAND_POOL_FLOW_STEPS.map((st, idx) => {
                const selected = idx === activeStageIdx;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setManualStoryIdx(idx)}
                    aria-pressed={selected}
                    className={`min-h-[36px] rounded-full px-3 py-1 font-editorial text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[#f5d08a] text-[#051d1a] font-medium'
                        : 'text-[#efe8da]/80 hover:text-[#faf6ee]'
                    }`}
                  >
                    {st.stageNumber}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={goNextStage}
                disabled={activeStageIdx === DEMAND_POOL_FLOW_STEPS.length - 1}
                aria-label="Next story stage"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#faf6ee] transition-colors hover:bg-[#f6f1e7]/10 disabled:opacity-30 cursor-pointer disabled:cursor-default"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Ascending Evidence Ladder (Conceptual Framework) */}
        <div
          className={`border-t border-[#f6f1e7]/16 ${
            presentationStage ? 'mt-5 pt-4' : 'mt-10 pt-7'
          }`}
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <p className="font-editorial text-xs text-[#8ed6c6]">
              The Evidence Ladder · Conceptual validation framework
            </p>
            <p className="font-editorial text-xs italic text-[#efe8da]/70">
              Select any stepping stone to inspect commercial proof
            </p>
          </div>

          {/* Seven Horizontal Ascending Stepping Stones */}
          <div
            className={`grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7 lg:items-end ${
              presentationStage ? 'mt-3' : 'mt-6'
            }`}
          >
            {EVIDENCE_LADDER_RUNGS.map((rung) => {
              const isSelected = rung.level === activeLevel;
              const isReached = rung.level <= activeLevel;
              const stepElevationClasses = [
                'lg:pb-2',
                'lg:pb-4',
                'lg:pb-6',
                'lg:pb-8',
                'lg:pb-10',
                'lg:pb-12',
                'lg:pb-14',
              ][rung.level - 1] ?? 'lg:pb-2';
              return (
                <button
                  key={rung.level}
                  type="button"
                  onClick={() => setSelectedRung(rung.level)}
                  aria-pressed={isSelected}
                  className={`group flex min-h-[68px] flex-col justify-between border-b-2 pb-2.5 pt-2 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d08a]/70 ${stepElevationClasses} ${
                    isSelected
                      ? 'border-[#f5d08a] text-[#f5d08a]'
                      : isReached
                        ? 'border-[#8ed6c6]/70 text-[#faf6ee] hover:border-[#f5d08a]'
                        : 'border-[#f6f1e7]/18 text-[#efe8da]/52 hover:border-[#f6f1e7]/45 hover:text-[#efe8da]/85'
                  }`}
                >
                  <span className="font-display text-xs tabular-nums opacity-75">
                    0{rung.level}
                  </span>
                  <span className="font-display mt-1 text-[16px] leading-tight">
                    {rung.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Stepping Stone Explanation + Prominent Statement */}
          <div className="mt-5 flex flex-col gap-4 border-t border-[#f6f1e7]/12 pt-4 lg:flex-row lg:items-baseline lg:justify-between">
            <p aria-live="polite" className="font-editorial text-[14.5px] text-[#8ed6c6]">
              <strong className="font-normal text-[#faf6ee]">{activeRung.level}. {activeRung.title}:</strong>{' '}
              {activeRung.explanation}
            </p>

            <p className="font-display text-xl italic text-[#f5d08a] sm:text-2xl shrink-0">
              {DEMAND_POOL_MESSAGE}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
