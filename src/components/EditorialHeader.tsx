export type NavSectionKey = 'problem' | 'process' | 'ecosystem' | 'demand' | 'future';

interface EditorialHeaderProps {
  onSelectSection: (section: NavSectionKey) => void;
  onResetTop: () => void;
  onEnterPresentation: () => void;
  surfaceTheme: 'dark' | 'light';
  activeNav?: NavSectionKey | null;
}

const NAV_ITEMS: ReadonlyArray<{ key: NavSectionKey; label: string }> = [
  { key: 'problem', label: 'Problem' },
  { key: 'process', label: 'Process' },
  { key: 'ecosystem', label: 'Ecosystem' },
  { key: 'demand', label: 'Demand' },
  { key: 'future', label: 'Future' },
];

export function EditorialHeader({
  onSelectSection,
  onResetTop,
  onEnterPresentation,
  surfaceTheme,
  activeNav,
}: EditorialHeaderProps) {
  const isLight = surfaceTheme === 'light';

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-30 px-3.5 pt-3.5 pb-5 transition-colors duration-300 sm:px-10 sm:pt-6 sm:pb-7 md:px-14"
      style={{
        background: isLight
          ? 'linear-gradient(to bottom, rgba(245, 239, 230, 0.94) 0%, rgba(245, 239, 230, 0.62) 65%, transparent 100%)'
          : 'linear-gradient(to bottom, rgba(4, 20, 18, 0.68) 0%, rgba(4, 20, 18, 0.26) 65%, transparent 100%)',
      }}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 sm:gap-8">
        <div className="pointer-events-auto flex flex-col items-start shrink-0">
          <button
            type="button"
            onClick={onResetTop}
            aria-label="KOPI home"
            className={`font-display flex min-h-[36px] items-center text-[14px] font-normal uppercase tracking-[0.24em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 whitespace-nowrap shrink-0 cursor-pointer sm:text-[18px] sm:tracking-[0.30em] ${
              isLight
                ? 'text-[#182823] hover:text-[#9c4527]'
                : 'text-[#f6f1e7] hover:opacity-80 pond-text-shadow'
            }`}
          >
            KOPI
          </button>
          <span
            aria-hidden="true"
            className="mt-1 hidden h-px w-20 transition-all duration-300 sm:block"
            style={{
              background: isLight
                ? 'linear-gradient(to right, rgba(24, 40, 35, 0.35), rgba(24, 40, 35, 0))'
                : 'linear-gradient(to right, rgba(246, 241, 231, 0.42), rgba(246, 241, 231, 0))',
            }}
          />
        </div>

        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto flex items-center gap-1 min-[400px]:gap-2 sm:gap-6 md:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectSection(item.key)}
                className={`font-editorial relative min-h-[40px] px-0.5 py-1.5 text-[10.5px] min-[400px]:text-[11.5px] tracking-[0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 whitespace-nowrap shrink-0 cursor-pointer sm:px-1 sm:text-[15px] sm:tracking-[0.02em] after:absolute after:inset-x-0.5 after:bottom-1.5 after:h-px after:origin-left after:transition-transform after:duration-200 sm:after:inset-x-1 ${
                  isLight
                    ? `${isActive ? 'text-[#9c4527] after:scale-x-100' : 'text-[#182823]/85 hover:text-[#182823] after:scale-x-0 hover:after:scale-x-100'} after:bg-[#9c4527]/75`
                    : `${isActive ? 'text-[#f5d08a] after:scale-x-100' : 'text-[#f6f1e7]/90 hover:text-[#f6f1e7] after:scale-x-0 hover:after:scale-x-100'} pond-text-shadow after:bg-[#f6f1e7]/70`
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="pointer-events-auto flex items-center shrink-0">
          <button
            type="button"
            onClick={onEnterPresentation}
            aria-label="Enter presentation mode"
            className={`font-editorial inline-flex min-h-[36px] items-center rounded-full border px-2.5 py-1 text-[11px] tracking-[0.04em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98842]/70 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-[38px] sm:px-4 sm:py-1.5 sm:text-[13.5px] ${
              isLight
                ? 'border-[#182823]/25 text-[#182823] hover:border-[#9c4527] hover:text-[#9c4527]'
                : 'border-[#f6f1e7]/30 bg-[#051d1a]/30 text-[#f6f1e7] hover:border-[#f5d08a] hover:text-[#f5d08a] pond-text-shadow'
            }`}
          >
            Present
          </button>
        </div>
      </div>
    </header>
  );
}
