import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  List,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Waves,
  X,
} from 'lucide-react';
import { CHAPTERS } from '../presentation/chapters';

interface PresentationBarProps {
  currentIndex: number;
  surfaceTheme: 'dark' | 'light';
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  isPaused: boolean;
  reducedMotion: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectIndex: (index: number) => void;
  onTogglePause: () => void;
  onToggleReducedMotion: () => void;
  onToggleFullscreen: () => void;
  onExit: () => void;
}

export function PresentationBar({
  currentIndex,
  surfaceTheme,
  isFullscreen,
  fullscreenSupported,
  isPaused,
  reducedMotion,
  onPrev,
  onNext,
  onSelectIndex,
  onTogglePause,
  onToggleReducedMotion,
  onToggleFullscreen,
  onExit,
}: PresentationBarProps) {
  const [indexOpen, setIndexOpen] = useState(false);

  const current = CHAPTERS[currentIndex] ?? CHAPTERS[0];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === CHAPTERS.length - 1;
  const isLight = surfaceTheme === 'light';
  const progressPct = ((currentIndex + 1) / CHAPTERS.length) * 100;
  const totalPadded = String(CHAPTERS.length).padStart(2, '0');

  return (
    <>
      {/* Subtle 2px presentation progress hairline at top */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          className={`h-full transition-all duration-500 ease-out ${
            isLight ? 'bg-[#9c4527]' : 'bg-[#f5d08a]'
          }`}
          style={{ width: `${progressPct.toFixed(2)}%` }}
        />
      </div>

      {/* Quick Section Index Popover */}
      {indexOpen && (
        <div
          role="dialog"
          aria-label="Jump to presentation section"
          className={`fixed bottom-18 left-4 z-50 max-h-[65vh] w-72 overflow-y-auto rounded-2xl border p-2 shadow-xl sm:bottom-20 sm:left-8 ${
            isLight
              ? 'border-[#182823]/15 bg-[#faf6ee] text-[#182823]'
              : 'border-[#f6f1e7]/18 bg-[#041816] text-[#f6f1e7]'
          }`}
        >
          <div className="flex items-center justify-between border-b border-current/10 px-3 py-2">
            <span className="font-display text-xs uppercase tracking-[0.2em] opacity-75">
              Sections (01–{totalPadded})
            </span>
            <button
              type="button"
              onClick={() => setIndexOpen(false)}
              aria-label="Close section list"
              className="rounded p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1 space-y-0.5">
            {CHAPTERS.map((ch, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    onSelectIndex(idx);
                    setIndexOpen(false);
                  }}
                  className={`flex w-full items-baseline gap-2.5 rounded-lg px-3 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? isLight
                        ? 'bg-[#9c4527]/12 text-[#9c4527] font-medium'
                        : 'bg-[#f5d08a]/18 text-[#f5d08a] font-medium'
                      : isLight
                        ? 'hover:bg-[#182823]/6'
                        : 'hover:bg-[#f6f1e7]/8'
                  }`}
                >
                  <span className="font-display tabular-nums opacity-75">{ch.number}</span>
                  <span className="font-editorial truncate">{ch.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Discreet bottom presentation control bar */}
      <div
        role="region"
        aria-label="Presentation controls"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-4 px-4 pb-3 pt-2 sm:px-8 sm:pb-5"
      >
        {/* Dynamic section counter & index toggle */}
        <button
          type="button"
          onClick={() => setIndexOpen((prev) => !prev)}
          aria-expanded={indexOpen}
          aria-label="Toggle section index"
          className={`pointer-events-auto flex items-center gap-2.5 rounded-full px-3.5 py-1.5 transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 ${
            isLight
              ? 'bg-[#faf6ee]/92 text-[#182823] border border-[#182823]/14'
              : 'bg-[#041917]/84 text-[#f6f1e7] border border-[#f6f1e7]/16'
          }`}
        >
          <List className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
          <span
            aria-live="polite"
            className={`font-display text-xs tabular-nums tracking-[0.18em] ${
              isLight ? 'text-[#9c4527]' : 'text-[#f5d08a]'
            }`}
          >
            {current.number} / {totalPadded}
          </span>
          <span className="font-editorial hidden text-xs sm:inline whitespace-nowrap">
            {current.title}
          </span>
        </button>

        {/* Unobtrusive on-screen navigation & playback controls */}
        <div
          className={`pointer-events-auto flex items-center gap-1 rounded-full p-1 transition-colors duration-300 ${
            isLight
              ? 'bg-[#faf6ee]/94 text-[#182823] border border-[#182823]/14 shadow-sm'
              : 'bg-[#041917]/86 text-[#f6f1e7] border border-[#f6f1e7]/18 shadow-lg'
          }`}
        >
          <button
            type="button"
            onClick={onPrev}
            disabled={isFirst}
            aria-label="Previous section (Left Arrow)"
            title="Previous section (Left Arrow)"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 ${
              isLight ? 'hover:bg-[#182823]/8' : 'hover:bg-[#f6f1e7]/12'
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={isLast}
            aria-label="Next section (Right Arrow or Space)"
            title="Next section (Right Arrow or Space)"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 ${
              isLight ? 'hover:bg-[#182823]/8' : 'hover:bg-[#f6f1e7]/12'
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <span
            aria-hidden="true"
            className={`mx-1 h-4 w-px ${isLight ? 'bg-[#182823]/15' : 'bg-[#f6f1e7]/18'}`}
          />

          <button
            type="button"
            onClick={onTogglePause}
            aria-pressed={isPaused}
            aria-label={isPaused ? 'Resume ambiance (P)' : 'Pause ambiance (P)'}
            title={isPaused ? 'Resume ambiance (P)' : 'Pause ambiance (P)'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 ${
              isLight ? 'hover:bg-[#182823]/8' : 'hover:bg-[#f6f1e7]/12'
            }`}
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleReducedMotion}
            aria-pressed={reducedMotion}
            aria-label={reducedMotion ? 'Enable ambient motion (R)' : 'Calm ambient motion (R)'}
            title={reducedMotion ? 'Calm mode active (R)' : 'Calm ambient motion (R)'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 ${
              reducedMotion
                ? isLight
                  ? 'bg-[#9c4527]/14 text-[#9c4527]'
                  : 'bg-[#f5d08a]/20 text-[#f5d08a]'
                : isLight
                  ? 'hover:bg-[#182823]/8'
                  : 'hover:bg-[#f6f1e7]/12'
            }`}
          >
            <Waves className="h-3.5 w-3.5" />
          </button>

          {fullscreenSupported && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen (F)' : 'Enter fullscreen (F)'}
              title={isFullscreen ? 'Exit fullscreen (F)' : 'Enter fullscreen (F)'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 ${
                isLight ? 'hover:bg-[#182823]/8' : 'hover:bg-[#f6f1e7]/12'
              }`}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onExit}
            aria-label="Exit presentation mode (Escape)"
            title="Exit presentation mode (Escape)"
            className={`ml-0.5 inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-editorial text-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 ${
              isLight
                ? 'hover:bg-[#9c4527]/10 hover:text-[#9c4527]'
                : 'hover:bg-[#f5d08a]/15 hover:text-[#f5d08a]'
            }`}
          >
            <X className="h-3.5 w-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </div>
    </>
  );
}
