import { Waves } from 'lucide-react';
import { CHAPTERS } from '../presentation/chapters';

interface ChapterProgressRailProps {
  activeIndex: number;
  scrollFraction: number;
  surfaceTheme: 'dark' | 'light';
  onSelectChapter: (chapterId: string) => void;
  reducedMotion?: boolean;
  onToggleReducedMotion?: () => void;
}

export function ChapterProgressRail({
  activeIndex,
  scrollFraction,
  surfaceTheme,
  onSelectChapter,
  reducedMotion = false,
  onToggleReducedMotion,
}: ChapterProgressRailProps) {
  const isLight = surfaceTheme === 'light';
  const current = CHAPTERS[activeIndex] ?? CHAPTERS[0];
  const totalPadded = String(CHAPTERS.length).padStart(2, '0');

  return (
    <>
      {/* Mobile discreet top hairline progress */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] md:hidden"
      >
        <div
          className={`h-full transition-colors duration-300 ${
            isLight ? 'bg-[#9c4527]' : 'bg-[#f5d08a]'
          }`}
          style={{ width: `${Math.round(scrollFraction * 100)}%` }}
        />
      </div>

      {/* Desktop / Tablet discreet right-edge dynamic section index rail */}
      <aside
        aria-label="Presentation section progress"
        className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-1.5 md:flex lg:right-6"
      >
        <div
          aria-live="polite"
          className={`font-display mb-1 text-[11px] tabular-nums tracking-[0.2em] transition-colors duration-300 ${
            isLight ? 'text-[#182823]/78' : 'text-[#f6f1e7]/85 pond-text-shadow'
          }`}
        >
          {current.number} / {totalPadded}
        </div>

        <nav className="flex flex-col items-end gap-1" aria-label="Jump to section">
          {CHAPTERS.map((ch, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                aria-label={`Jump to ${ch.number} ${ch.title}`}
                aria-current={isActive ? 'step' : undefined}
                className="group relative flex min-h-[20px] items-center justify-end gap-2.5 py-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70"
              >
                <span
                  className={`pointer-events-none font-editorial rounded px-2 py-0.5 text-[11px] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 whitespace-nowrap ${
                    isLight
                      ? 'bg-[#faf6ee]/95 text-[#182823] shadow-sm'
                      : 'bg-[#051d1a]/90 text-[#f6f1e7]'
                  }`}
                >
                  {ch.number} · {ch.title}
                </span>
                <span
                  aria-hidden="true"
                  className={`block h-[2px] shrink-0 rounded-full transition-all duration-300 ${
                    isActive
                      ? isLight
                        ? 'w-6 bg-[#9c4527]'
                        : 'w-6 bg-[#f5d08a]'
                      : isLight
                        ? 'w-2.5 bg-[#182823]/28 group-hover:w-4 group-hover:bg-[#182823]/60'
                        : 'w-2.5 bg-[#f6f1e7]/35 group-hover:w-4 group-hover:bg-[#f6f1e7]/75'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {onToggleReducedMotion && (
          <button
            type="button"
            onClick={onToggleReducedMotion}
            aria-pressed={reducedMotion}
            aria-label={reducedMotion ? 'Enable ambient motion' : 'Reduce ambient motion'}
            title={reducedMotion ? 'Motion calmed — click to restore' : 'Reduce ambient motion'}
            className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-editorial text-[10.5px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 ${
              isLight
                ? 'border-[#182823]/18 bg-[#faf6ee]/88 text-[#182823]/80 hover:border-[#9c4527] hover:text-[#9c4527]'
                : 'border-[#f6f1e7]/20 bg-[#051d1a]/75 text-[#f6f1e7]/85 hover:border-[#f5d08a] hover:text-[#f5d08a]'
            }`}
          >
            <Waves className="h-3 w-3" aria-hidden="true" />
            <span>{reducedMotion ? 'Calm' : 'Motion'}</span>
          </button>
        )}
      </aside>
    </>
  );
}
