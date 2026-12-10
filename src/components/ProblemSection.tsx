import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  APPROACH_COMPARISON,
  PROBLEM_SIDES,
  WORKFLOW_OUTCOME_NOTE,
} from '../presentation/chapters';

interface ProblemSectionProps {
  convergenceProgress: number;
  reducedMotion: boolean;
  presentationStage?: boolean;
}

function EntrepreneurIllustration() {
  return (
    <svg
      width="72"
      height="72"
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
      className="text-[#f5d08a]"
    >
      <circle cx="36" cy="36" r="34" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
      <circle cx="36" cy="24" r="7.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M21 53 C21 42, 28 37, 36 37 C44 37, 51 42, 51 53"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M46 16 L51 11 M50 22 L56 22"
        stroke="currentColor"
        strokeOpacity="0.6"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BusinessOwnerIllustration() {
  return (
    <svg
      width="72"
      height="72"
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
      className="text-[#8ed6c6]"
    >
      <circle cx="36" cy="36" r="34" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
      <circle cx="36" cy="24" r="7.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M21 53 C21 42, 28 37, 36 37 C44 37, 51 42, 51 53"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M27 46 H45 M30 51 H42"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ProblemSection({
  convergenceProgress,
  reducedMotion,
  presentationStage = false,
}: ProblemSectionProps) {
  const [useKopi, setUseKopi] = useState(true);

  const p =
    reducedMotion || presentationStage
      ? 1
      : Math.min(1, Math.max(0, convergenceProgress));
  const lateralShiftPx = reducedMotion ? 0 : (1 - p) * 26;
  const activeApproach = APPROACH_COMPARISON[useKopi ? 1 : 0];

  return (
    <section
      id="chapter-problem"
      aria-labelledby="sec2-heading"
      className={`relative z-10 mx-auto flex max-w-[1160px] flex-col justify-center px-6 text-[#f6f1e7] sm:px-10 md:pl-14 ${
        presentationStage
          ? 'min-h-screen py-10 pb-24 md:pr-14'
          : 'min-h-screen py-28 md:pr-24 lg:py-36'
      }`}
    >
      {/* Headline */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-editorial text-xs text-[#e6c47e]/90 pond-text-shadow">
          02 · The Problem
        </p>
        <h2
          id="sec2-heading"
          className="font-display mt-3 text-[clamp(2.2rem,4.2vw,3.65rem)] font-normal italic leading-[1.08] text-[#faf6ee] pond-text-shadow [text-wrap:balance]"
        >
          What if we found customers before building products?
        </h2>
      </div>

      {/* Open Spacious Split Composition — Zero Enclosing Boxes */}
      <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:mt-14 lg:grid-cols-11 lg:gap-4">
        {/* Left: Entrepreneur */}
        <div
          style={{
            transform: `translate3d(-${lateralShiftPx.toFixed(1)}px, 0, 0)`,
          }}
          className="flex flex-col items-center text-center transition-transform duration-300 lg:col-span-4 lg:items-end lg:text-right"
        >
          <EntrepreneurIllustration />
          <h3 className="font-display mt-4 text-2xl italic text-[#faf6ee] sm:text-[28px] pond-text-shadow">
            {PROBLEM_SIDES[0].role}
          </h3>
          <p className="font-editorial mt-1 text-xs italic text-[#efe8da]/65">
            {PROBLEM_SIDES[0].statementKind}
          </p>
          <ul className="mt-3.5 space-y-2.5">
            {PROBLEM_SIDES[0].lines.map((line) => (
              <li
                key={line}
                className="font-editorial text-[16px] leading-relaxed text-[#f5d08a] pond-text-shadow"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>

        {/* Center: Kopi Connection */}
        <div className="flex items-center justify-center py-2 lg:col-span-3">
          <div className="flex items-center gap-3 sm:gap-4">
            <span
              aria-hidden="true"
              className="h-px w-10 sm:w-14 transition-opacity duration-300"
              style={{
                opacity: 0.35 + p * 0.65,
                background:
                  'linear-gradient(to right, rgba(245, 208, 138, 0.1), rgba(245, 208, 138, 0.85))',
              }}
            />
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full border border-[#f5d08a]/55 bg-[#051d1a]/75 transition-transform duration-300"
              style={{
                transform: `scale(${(0.92 + p * 0.12).toFixed(2)})`,
              }}
            >
              <span className="font-display text-sm tracking-[0.2em] text-[#faf6ee]">
                KOPI
              </span>
            </div>
            <span
              aria-hidden="true"
              className="h-px w-10 sm:w-14 transition-opacity duration-300"
              style={{
                opacity: 0.35 + p * 0.65,
                background:
                  'linear-gradient(to left, rgba(142, 214, 198, 0.1), rgba(142, 214, 198, 0.85))',
              }}
            />
          </div>
        </div>

        {/* Right: Business Owner */}
        <div
          style={{
            transform: `translate3d(${lateralShiftPx.toFixed(1)}px, 0, 0)`,
          }}
          className="flex flex-col items-center text-center transition-transform duration-300 lg:col-span-4 lg:items-start lg:text-left"
        >
          <BusinessOwnerIllustration />
          <h3 className="font-display mt-4 text-2xl italic text-[#faf6ee] sm:text-[28px] pond-text-shadow">
            {PROBLEM_SIDES[1].role}
          </h3>
          <p className="font-editorial mt-1 text-xs italic text-[#efe8da]/65">
            {PROBLEM_SIDES[1].statementKind}
          </p>
          <ul className="mt-3.5 space-y-2.5">
            {PROBLEM_SIDES[1].lines.map((line) => (
              <li
                key={line}
                className="font-editorial text-[16px] leading-relaxed text-[#8ed6c6] pond-text-shadow"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Single Toggle Sequence Comparison — Clean Hairline Composition */}
      <div className="mx-auto mt-14 w-full max-w-3xl border-t border-[#f6f1e7]/18 pt-8 text-center">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <button
            type="button"
            role="switch"
            aria-checked={useKopi}
            onClick={() => setUseKopi((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-3 rounded-full border border-[#f5d08a]/40 bg-[#041b18]/80 px-5 py-1.5 font-editorial text-sm text-[#faf6ee] transition-colors hover:border-[#f5d08a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d08a]/70 cursor-pointer whitespace-nowrap"
          >
            <span className={!useKopi ? 'text-[#f5d08a]' : 'text-[#efe8da]/60'}>
              Traditional
            </span>
            <span
              aria-hidden="true"
              className="relative inline-flex h-4 w-8 items-center rounded-full bg-[#f6f1e7]/18 p-0.5"
            >
              <span
                className={`h-3 w-3 rounded-full bg-[#f5d08a] transition-transform duration-200 ${
                  useKopi ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
            <span className={useKopi ? 'text-[#f5d08a]' : 'text-[#efe8da]/60'}>
              With Kopi
            </span>
          </button>
        </div>

        <div
          aria-live="polite"
          className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5"
        >
          {activeApproach.steps.map((step, i) => (
            <span key={step} className="inline-flex items-center gap-2.5 sm:gap-3.5">
              <span
                className={`font-display text-xl sm:text-2xl pond-text-shadow transition-colors duration-200 ${
                  useKopi ? 'italic text-[#faf6ee]' : 'text-[#efe8da]/75'
                }`}
              >
                {step}
              </span>
              {i < activeApproach.steps.length - 1 && (
                <ArrowRight
                  className={`h-4 w-4 shrink-0 ${
                    useKopi ? 'text-[#f5d08a]' : 'text-[#efe8da]/50'
                  }`}
                  aria-hidden="true"
                />
              )}
            </span>
          ))}
        </div>

        <p className="font-editorial mt-3.5 text-sm italic text-[#8ed6c6]/90 pond-text-shadow">
          {WORKFLOW_OUTCOME_NOTE}
        </p>
      </div>
    </section>
  );
}
