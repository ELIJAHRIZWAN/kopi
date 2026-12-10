import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ECOSYSTEM_DIFFERENTIATION,
  ECOSYSTEM_MODULES,
  type EcosystemModule,
  type ModuleMaturity,
} from '../presentation/chapters';
import { AtmosphericBackground } from './AtmosphericBackground';

interface EcosystemSectionProps {
  reducedMotion: boolean;
  paused?: boolean;
  presentationStage?: boolean;
}

function getStatusClass(status: ModuleMaturity): string {
  switch (status) {
    case 'Existing prototype':
      return 'text-[#8ed6c6]';
    case 'Proposed flagship feature':
      return 'text-[#f5d08a]';
    case 'Proposed module':
      return 'text-[#f5d08a]/85';
    case 'Future capability':
      return 'text-[#efe8da]/68';
  }
}

function ProductConceptPreview({ mod }: { mod: EcosystemModule }) {
  switch (mod.id) {
    case 'kopi-radar':
      return (
        <svg viewBox="0 0 480 210" className="h-auto w-full" aria-hidden="true">
          <rect
            x="16"
            y="12"
            width="448"
            height="186"
            rx="10"
            fill="#051c19"
            fillOpacity="0.88"
            stroke="#f6f1e7"
            strokeOpacity="0.14"
          />
          <circle cx="116" cy="105" r="62" fill="none" stroke="#8ed6c6" strokeOpacity="0.22" />
          <circle
            cx="116"
            cy="105"
            r="36"
            fill="none"
            stroke="#f5d08a"
            strokeOpacity="0.45"
            strokeDasharray="3 5"
          />
          <line x1="116" y1="105" x2="160" y2="62" stroke="#f5d08a" strokeWidth="1.5" />
          <circle cx="160" cy="62" r="4.5" fill="#f5d08a" />
          <circle cx="88" cy="80" r="3.2" fill="#8ed6c6" />
          <circle cx="142" cy="138" r="3.2" fill="#8ed6c6" />

          <line x1="214" y1="58" x2="394" y2="58" stroke="#faf6ee" strokeOpacity="0.62" strokeWidth="1.6" />
          <line x1="214" y1="74" x2="346" y2="74" stroke="#8ed6c6" strokeOpacity="0.34" strokeWidth="1.2" />
          <line x1="214" y1="105" x2="408" y2="105" stroke="#f5d08a" strokeOpacity="0.72" strokeWidth="1.6" />
          <line x1="214" y1="121" x2="362" y2="121" stroke="#8ed6c6" strokeOpacity="0.32" strokeWidth="1.2" />
          <line x1="214" y1="152" x2="384" y2="152" stroke="#efe8da" strokeOpacity="0.48" strokeWidth="1.4" />
        </svg>
      );

    case 'kopi-intelligence':
      return (
        <svg viewBox="0 0 480 210" className="h-auto w-full" aria-hidden="true">
          <rect
            x="16"
            y="12"
            width="448"
            height="186"
            rx="10"
            fill="#051c19"
            fillOpacity="0.88"
            stroke="#f6f1e7"
            strokeOpacity="0.14"
          />
          <line x1="48" y1="48" x2="214" y2="48" stroke="#f5d08a" strokeWidth="2" />
          <line x1="48" y1="68" x2="426" y2="68" stroke="#f6f1e7" strokeOpacity="0.16" />

          <text x="48" y="96" fill="#8ed6c6" fontSize="11.5" fontFamily="Newsreader, Georgia, serif">
            Affected segment &amp; workarounds
          </text>
          <line x1="48" y1="114" x2="218" y2="114" stroke="#faf6ee" strokeOpacity="0.35" strokeWidth="1.4" />
          <line x1="48" y1="132" x2="192" y2="132" stroke="#efe8da" strokeOpacity="0.24" strokeWidth="1.4" />

          <line x1="246" y1="84" x2="246" y2="174" stroke="#f6f1e7" strokeOpacity="0.14" />

          <text x="272" y="96" fill="#f5d08a" fontSize="11.5" fontFamily="Newsreader, Georgia, serif">
            Counterevidence &amp; limits
          </text>
          <line x1="272" y1="114" x2="418" y2="114" stroke="#f5d08a" strokeOpacity="0.42" strokeWidth="1.4" />
          <line x1="272" y1="132" x2="394" y2="132" stroke="#efe8da" strokeOpacity="0.24" strokeWidth="1.4" />
        </svg>
      );

    case 'kopi-demand-pools':
      return (
        <svg viewBox="0 0 480 210" className="h-auto w-full" aria-hidden="true">
          <rect
            x="16"
            y="12"
            width="448"
            height="186"
            rx="10"
            fill="#051c19"
            fillOpacity="0.88"
            stroke="#f6f1e7"
            strokeOpacity="0.14"
          />
          {[58, 105, 152].map((y, idx) => (
            <g key={y}>
              <line
                x1="108"
                y1={y}
                x2="232"
                y2="105"
                stroke="#8ed6c6"
                strokeOpacity="0.45"
                strokeDasharray="3 4"
              />
              <rect
                x="68"
                y={y - 12}
                width="44"
                height="24"
                rx="5"
                fill="#072722"
                stroke="#8ed6c6"
                strokeOpacity="0.65"
              />
              <text
                x="90"
                y={y + 4}
                textAnchor="middle"
                fill="#faf6ee"
                fontSize="10"
                fontFamily="Newsreader, Georgia, serif"
              >
                Firm {idx + 1}
              </text>
            </g>
          ))}

          <circle cx="240" cy="105" r="39" fill="#072822" stroke="#f5d08a" strokeWidth="1.6" />
          <text
            x="240"
            y="102"
            textAnchor="middle"
            fill="#faf6ee"
            fontSize="13.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
          >
            Demand
          </text>
          <text
            x="240"
            y="118"
            textAnchor="middle"
            fill="#f5d08a"
            fontSize="13.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
          >
            Pool
          </text>

          <line x1="279" y1="105" x2="362" y2="105" stroke="#f5d08a" strokeWidth="1.6" />
          <circle cx="386" cy="105" r="24" fill="#f5d08a" />
          <text
            x="386"
            y="109"
            textAnchor="middle"
            fill="#051c19"
            fontSize="11.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontWeight="600"
          >
            Founder
          </text>
        </svg>
      );

    case 'kopi-labs':
      return (
        <svg viewBox="0 0 480 210" className="h-auto w-full" aria-hidden="true">
          <rect
            x="16"
            y="12"
            width="448"
            height="186"
            rx="10"
            fill="#051c19"
            fillOpacity="0.88"
            stroke="#f6f1e7"
            strokeOpacity="0.14"
          />
          <path d="M 76 148 L 176 86 L 284 122 L 394 54" fill="none" stroke="#f5d08a" strokeWidth="1.8" />
          {[
            { x: 76, y: 148, label: 'Hypothesis' },
            { x: 176, y: 86, label: 'Interview' },
            { x: 284, y: 122, label: 'Price check' },
            { x: 394, y: 54, label: 'Decision' },
          ].map((pt, idx) => (
            <g key={pt.label}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="5.5"
                fill={idx === 3 ? '#f5d08a' : '#072722'}
                stroke={idx === 3 ? '#f5d08a' : '#8ed6c6'}
                strokeWidth="1.4"
              />
              <text
                x={pt.x}
                y={pt.y + 20}
                textAnchor="middle"
                fill="#efe8da"
                fontSize="10.5"
                fontFamily="Newsreader, Georgia, serif"
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'kopi-launch':
      return (
        <svg viewBox="0 0 480 210" className="h-auto w-full" aria-hidden="true">
          <rect
            x="16"
            y="12"
            width="448"
            height="186"
            rx="10"
            fill="#051c19"
            fillOpacity="0.88"
            stroke="#f6f1e7"
            strokeOpacity="0.14"
          />
          <line
            x1="88"
            y1="104"
            x2="392"
            y2="104"
            stroke="#8ed6c6"
            strokeOpacity="0.42"
            strokeDasharray="4 5"
          />
          {[
            { x: 108, label: 'Agreed pilot' },
            { x: 240, label: 'Active adoption' },
            { x: 372, label: 'Renewal' },
          ].map((node, i) => (
            <g key={node.label}>
              <circle
                cx={node.x}
                cy="104"
                r={i === 2 ? 22 : 17}
                fill={i === 2 ? '#f5d08a' : '#072722'}
                stroke={i === 2 ? '#ffe5ad' : '#8ed6c6'}
                strokeWidth="1.4"
              />
              <text
                x={node.x}
                y="148"
                textAnchor="middle"
                fill="#faf6ee"
                fontSize="12"
                fontFamily="Cormorant Garamond, Georgia, serif"
                fontStyle="italic"
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      );
  }
}

export function EcosystemSection({
  reducedMotion,
  paused = false,
  presentationStage = false,
}: EcosystemSectionProps) {
  const [selectedId, setSelectedId] = useState<EcosystemModule['id']>('kopi-demand-pools');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const sectionRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const activeModule =
    ECOSYSTEM_MODULES.find((m) => m.id === selectedId) ?? ECOSYSTEM_MODULES[2];

  // Smooth scroll-driven feature reveal across capability rows
  useEffect(() => {
    if (reducedMotion || presentationStage || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-eco-row]', {
        opacity: 0.35,
        y: 12,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion, presentationStage]);

  // Smooth crossfade when switching selected capability
  useEffect(() => {
    if (reducedMotion || !previewRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        previewRef.current,
        { opacity: 0.35, y: 8 },
        { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out', clearProps: 'transform,opacity' },
      );
    }, previewRef);
    return () => ctx.revert();
  }, [selectedId, reducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({ rx: -ny * 3.5, ry: nx * 4.5 });
  };

  return (
    <section
      id="chapter-ecosystem"
      ref={sectionRef}
      aria-labelledby="sec4-heading"
      className={`relative z-10 overflow-hidden bg-transparent text-[#f6f1e7] ${
        presentationStage ? 'flex min-h-screen flex-col justify-center' : ''
      }`}
    >
      <AtmosphericBackground
        atmosphere="underwater-ecosystem"
        reducedMotion={reducedMotion}
        paused={paused}
        forceActive={presentationStage}
      />

      <div
        className={`relative z-10 mx-auto w-full max-w-[1180px] px-6 sm:px-10 md:pl-14 ${
          presentationStage ? 'py-7 pb-28 sm:pb-32 md:pr-14' : 'py-28 md:pr-24 lg:py-36'
        }`}
      >
        <div className="max-w-3xl">
          <p className="font-editorial text-xs text-[#e6c47e]/90 pond-text-shadow">
            04 · The Kopi Ecosystem
          </p>
          <h2
            id="sec4-heading"
            className="font-display mt-2.5 text-[clamp(2.2rem,4.2vw,3.65rem)] font-normal italic leading-[1.08] text-[#faf6ee] pond-text-shadow [text-wrap:balance]"
          >
            From discovery to your first customer.
          </h2>
          <p className="font-editorial mt-3 text-[15.5px] leading-relaxed text-[#8ed6c6] pond-text-shadow">
            {ECOSYSTEM_DIFFERENTIATION}
          </p>
        </div>

        {/* Spacious Editorial Two-Column Showcase */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Five Selectable Capabilities (Demand Pools default focal point) */}
          <div className="divide-y divide-[#f6f1e7]/16 border-y border-[#f6f1e7]/16 lg:col-span-5">
            {ECOSYSTEM_MODULES.map((mod) => {
              const active = mod.id === selectedId;
              return (
                <button
                  key={mod.id}
                  data-eco-row
                  type="button"
                  onClick={() => setSelectedId(mod.id)}
                  aria-pressed={active}
                  className={`group flex min-h-[44px] w-full items-start justify-between gap-4 py-3.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d08a]/75 ${
                    active ? 'opacity-100' : 'opacity-72 hover:opacity-100'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span
                        className={`font-display text-sm tabular-nums ${
                          active ? 'text-[#f5d08a]' : 'text-[#8ed6c6]/70'
                        }`}
                      >
                        {mod.number}
                      </span>
                      <span
                        className={`font-display text-2xl transition-colors ${
                          active
                            ? 'italic text-[#faf6ee]'
                            : 'text-[#efe8da]/85 group-hover:text-[#f5d08a]'
                        }`}
                      >
                        {mod.name}
                      </span>
                      {mod.isFocalDefault && (
                        <span className="font-editorial text-[11.5px] italic text-[#f5d08a]">
                          · Focal point
                        </span>
                      )}
                    </div>
                    <p className="font-editorial mt-1 pl-7 text-[14.5px] text-[#8ed6c6]/85">
                      {mod.tagline}
                    </p>
                  </div>

                  <span
                    className={`font-editorial shrink-0 pt-1 text-[11.5px] italic whitespace-nowrap ${getStatusClass(mod.status)}`}
                  >
                    {mod.status}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Large Interactive Product Preview on Translucent Deep Jade Surface */}
          <div
            className="lg:col-span-7"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
          >
            <div
              ref={previewRef}
              aria-live="polite"
              style={{
                transform: reducedMotion
                  ? 'none'
                  : `perspective(1200px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
              }}
              className="rounded-2xl border border-[#f6f1e7]/16 bg-[#041d1a]/72 p-6 transition-transform duration-300 ease-out sm:p-7"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#f6f1e7]/14 pb-3">
                <span className="font-display text-sm text-[#f5d08a]">
                  {activeModule.number} · {activeModule.name}
                </span>
                <span className={`font-editorial text-xs italic ${getStatusClass(activeModule.status)}`}>
                  {activeModule.status}
                </span>
              </div>

              <h3 className="font-display mt-3.5 text-2xl italic leading-snug text-[#faf6ee] sm:text-3xl">
                {activeModule.previewTitle}
              </h3>

              <p className="font-editorial mt-2 text-[15px] leading-[1.6] text-[#efe8da]/90">
                {activeModule.previewSummary}
              </p>

              {/* Conceptual Illustration */}
              <div className="mt-5">
                <ProductConceptPreview mod={activeModule} />
              </div>

              <ul className="mt-4 space-y-2 border-t border-[#f6f1e7]/14 pt-4">
                {activeModule.previewHighlights.map((item) => (
                  <li
                    key={item}
                    className="font-editorial flex items-start gap-2.5 text-[13.5px] leading-snug text-[#8ed6c6]"
                  >
                    <span className="text-[#f5d08a]" aria-hidden="true">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="font-editorial mt-4 border-t border-[#f6f1e7]/14 pt-3 text-xs italic text-[#efe8da]/68">
                Conceptual preview — illustrative structure, not live customer findings
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
