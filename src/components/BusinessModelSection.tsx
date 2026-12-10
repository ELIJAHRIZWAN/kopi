import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  BUSINESS_MODEL_STAGES,
  SPRINT_AUDIENCE_LINE,
  SPRINT_BOUNDARY_NOTE,
  SPRINT_CAPTION,
  SPRINT_METRICS,
  SPRINT_WORKFLOW_STEPS,
} from '../presentation/chapters';
import { AtmosphericBackground } from './AtmosphericBackground';

interface BusinessModelSectionProps {
  metricRevealProgress: number;
  reducedMotion: boolean;
  paused?: boolean;
  presentationStage?: boolean;
}

export function BusinessModelSection({
  metricRevealProgress,
  reducedMotion,
  paused = false,
  presentationStage = false,
}: BusinessModelSectionProps) {
  const [workflowExpanded, setWorkflowExpanded] = useState(false);

  const p =
    reducedMotion || presentationStage
      ? 1
      : Math.min(1, Math.max(0, metricRevealProgress));

  const formatMetricValue = (metric: (typeof SPRINT_METRICS)[number]) => {
    if (metric.numericTarget === null || reducedMotion || presentationStage) {
      return metric.value;
    }
    const val = Math.round(metric.numericTarget * Math.min(1, p * 1.15));
    if (metric.id === 'pricing') {
      return `₹${val.toLocaleString('en-IN')}`;
    }
    return String(val);
  };

  return (
    <section
      id="chapter-business-model"
      aria-labelledby="sec6-heading"
      className={`relative z-10 overflow-hidden bg-transparent text-[#f6f1e7] ${
        presentationStage ? 'flex min-h-screen flex-col justify-center' : ''
      }`}
    >
      <AtmosphericBackground
        atmosphere="underwater-sprints"
        reducedMotion={reducedMotion}
        paused={paused}
        forceActive={presentationStage}
      />

      <div
        className={`relative z-10 mx-auto w-full max-w-[1160px] px-6 sm:px-10 md:pl-14 ${
          presentationStage
            ? 'py-7 pb-28 sm:pb-32 md:pr-14'
            : 'py-28 md:pr-24 lg:py-36'
        }`}
      >
        <div className="max-w-3xl">
          <p className="font-editorial text-xs text-[#e6c47e]/90 pond-text-shadow">
            06 · How Kopi Makes Money
          </p>
          <h2
            id="sec6-heading"
            className="font-display mt-2.5 text-[clamp(2.2rem,4.2vw,3.65rem)] font-normal italic leading-[1.08] text-[#faf6ee] pond-text-shadow [text-wrap:balance]"
          >
            Research first. Revenue before expansion.
          </h2>
          <p className="font-editorial mt-3 text-[15.5px] leading-relaxed text-[#8ed6c6] pond-text-shadow">
            {SPRINT_AUDIENCE_LINE}
          </p>
        </div>

        {/* Four Large Typographic Figures — No Surrounding Cards */}
        <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-7 border-t border-[#f6f1e7]/16 pt-8 lg:grid-cols-4">
          {SPRINT_METRICS.map((metric, idx) => (
            <div
              key={metric.id}
              style={{
                opacity: reducedMotion ? 1 : Math.min(1, 0.35 + p * 0.65),
                transform: reducedMotion
                  ? 'none'
                  : `translate3d(0, ${((1 - p) * (10 + idx * 4)).toFixed(1)}px, 0)`,
              }}
            >
              <p
                className={`font-display text-[clamp(2.25rem,3.5vw,3.25rem)] font-normal tabular-nums leading-none pond-text-shadow ${
                  metric.id === 'pricing' ? 'text-[#f5d08a]' : 'text-[#faf6ee]'
                }`}
              >
                {formatMetricValue(metric)}
              </p>
              <p className="font-editorial mt-2.5 text-[14.5px] text-[#8ed6c6]">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        {/* One Shared Caption */}
        <p className="font-editorial mt-6 text-sm italic text-[#f5d08a]/88 pond-text-shadow">
          {SPRINT_CAPTION}
        </p>

        {/* Sprint Deliverables & Honest Boundary */}
        <div className="mt-7 border-t border-[#f6f1e7]/16 pt-6">
          <p className="font-editorial text-[14.5px] leading-relaxed text-[#efe8da]/88">
            {SPRINT_BOUNDARY_NOTE}
          </p>

          <button
            type="button"
            onClick={() => setWorkflowExpanded((prev) => !prev)}
            aria-expanded={workflowExpanded}
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 font-editorial text-sm text-[#f5d08a] hover:text-[#faf6ee] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d08a]/75"
          >
            <span>Sprint deliverables: Research → Customer conversations → Commercial experiments → Recommendation</span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                workflowExpanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {workflowExpanded && (
            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {SPRINT_WORKFLOW_STEPS.map((step, i) => (
                <div key={step.label}>
                  <p className="font-display text-lg italic text-[#faf6ee] flex items-center gap-1.5">
                    <span>{step.label}</span>
                    {i < SPRINT_WORKFLOW_STEPS.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 text-[#f5d08a]" aria-hidden="true" />
                    )}
                  </p>
                  <p className="font-editorial mt-1.5 text-[13.5px] leading-relaxed text-[#8ed6c6]/90">
                    {step.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Three Simple Business Model Stages: Now / Next / Later */}
        <div className="mt-9 grid grid-cols-1 gap-8 border-t border-[#f6f1e7]/16 pt-8 md:grid-cols-3">
          {BUSINESS_MODEL_STAGES.map((stage) => (
            <div key={stage.horizon}>
              <p className="font-display text-xl italic text-[#f5d08a]">
                {stage.horizon}:
              </p>
              <p className="font-editorial mt-1.5 text-[15.5px] leading-relaxed text-[#faf6ee]/92">
                {stage.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
