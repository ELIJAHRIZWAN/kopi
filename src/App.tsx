import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BusinessModelSection } from './components/BusinessModelSection';
import { ChapterProgressRail } from './components/ChapterProgressRail';
import { DemandPoolsSection } from './components/DemandPoolsSection';
import { EcosystemSection } from './components/EcosystemSection';
import { EditorialHeader, type NavSectionKey } from './components/EditorialHeader';
import { FutureSection } from './components/FutureSection';
import { HeroLockup } from './components/HeroLockup';
import { HowKopiWorksSection } from './components/HowKopiWorksSection';
import { PresentationBar } from './components/PresentationBar';
import { ProblemSection } from './components/ProblemSection';
import { UnderwaterBackdrop } from './components/UnderwaterBackdrop';
import { PondCanvas, type PondCanvasHandle } from './pond/PondCanvas';
import { getAtmosphereConfig } from './presentation/chapterMotion';
import { CHAPTERS, resolveActiveChapterIndex } from './presentation/chapters';
import {
  getPresentationAtmosphere,
  resolvePresentationKeyAction,
} from './presentation/presentationMode';

gsap.registerPlugin(ScrollTrigger);

const PRELOAD_CHAPTER_ASSETS: readonly string[] = [
  '/assets/aistudio/image_dbbd0818.png',
  '/assets/aistudio/image_12328888.png',
  '/assets/aistudio/image_82302d7e.png',
  '/assets/aistudio/image_3b61e869.png',
];

export default function App() {
  const pondRef = useRef<PondCanvasHandle>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const pondLayerRef = useRef<HTMLDivElement>(null);
  const heroWrapRef = useRef<HTMLDivElement>(null);
  const presentationStageRef = useRef<HTMLDivElement>(null);

  const pondDiveProgressRef = useRef(0);
  const pondActiveRef = useRef(true);
  const underwaterActiveRef = useRef(false);
  const underwaterOpacityRef = useRef(0);
  const underwaterZoomRef = useRef(1.03);

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [scrollFraction, setScrollFraction] = useState(0);

  // Reversible scroll-driven progress states for Sections 02, 03, 05, 06, 07
  const [problemConvergence, setProblemConvergence] = useState(0);
  const [flowProgress, setFlowProgress] = useState(0);
  const [ladderProgress, setLadderProgress] = useState(0);
  const [metricRevealProgress, setMetricRevealProgress] = useState(0);
  const [roadmapProgress, setRoadmapProgress] = useState(0);

  const lastProblemRef = useRef(0);
  const lastFlowRef = useRef(0);
  const lastLadderRef = useRef(0);
  const lastMetricRef = useRef(0);
  const lastRoadmapRef = useRef(0);

  // Dedicated Presentation Mode state
  const [presentationMode, setPresentationMode] = useState(false);
  const [presentationIndex, setPresentationIndex] = useState(0);
  const [environmentPaused, setEnvironmentPaused] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [presentationFlowProgress, setPresentationFlowProgress] = useState(0);
  const fullscreenInitiatedByPresentationRef = useRef(false);
  const fKeyTogglePendingRef = useRef(false);

  // Combine OS prefers-reduced-motion with user's manual Calm/Motion toggle
  const [osReducedMotion, setOsReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [reducedMotionOverride, setReducedMotionOverride] = useState<boolean | null>(null);
  const reducedMotion = reducedMotionOverride ?? osReducedMotion;

  const handleToggleReducedMotion = useCallback(() => {
    setReducedMotionOverride((prev) => !(prev ?? osReducedMotion));
  }, [osReducedMotion]);

  const fullscreenSupported =
    typeof document !== 'undefined' &&
    Boolean(document.fullscreenEnabled && document.documentElement?.requestFullscreen);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Preload visual assets smoothly
  useEffect(() => {
    const preloaded = PRELOAD_CHAPTER_ASSETS.map((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      return img;
    });
    return () => {
      preloaded.length = 0;
    };
  }, []);

  // Normal Scroll Mode GSAP ScrollTrigger orchestration across the 7 sections
  useEffect(() => {
    if (presentationMode) return;

    const rootEl = rootRef.current;
    const pondLayer = pondLayerRef.current;
    const heroWrap = heroWrapRef.current;
    if (!rootEl || !pondLayer || !heroWrap) return;

    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.from('[data-hero-item]', {
          opacity: 0,
          y: 14,
          duration: 0.85,
          stagger: 0.09,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }

      // Section 01 Dive -> Pond dissolves into UnderwaterBackdrop for Sections 02 & 03
      ScrollTrigger.create({
        trigger: '#chapter-opening',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          pondDiveProgressRef.current = p;

          const heroOpacity = Math.max(0, 1 - p * 1.6);
          heroWrap.style.opacity = heroOpacity.toFixed(3);
          heroWrap.style.transform = `translate3d(0, ${(-p * 36).toFixed(1)}px, 0)`;

          const pondOpacity = p < 0.32 ? 1 : Math.max(0, 1 - (p - 0.32) / 0.6);
          pondLayer.style.opacity = pondOpacity.toFixed(3);
          pondLayer.style.visibility = pondOpacity > 0.01 ? 'visible' : 'hidden';
          pondActiveRef.current = pondOpacity > 0.01;

          const uwOpacity = p < 0.18 ? 0 : Math.min(1, (p - 0.18) / 0.67);
          underwaterOpacityRef.current = uwOpacity;
          underwaterActiveRef.current = uwOpacity > 0.01;
          underwaterZoomRef.current = 1.02 + p * 0.04;
        },
      });

      // Keep UnderwaterBackdrop seamlessly active across Sections 02–06, then dissolve gently into Section 07
      ScrollTrigger.create({
        trigger: '#chapter-problem',
        start: 'top bottom',
        endTrigger: '#chapter-future',
        end: 'top 25%',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          underwaterZoomRef.current = 1.05 + p * 0.06;
          if (p > 0.88) {
            const fadeOut = Math.max(0, 1 - (p - 0.88) / 0.12);
            underwaterOpacityRef.current = fadeOut;
            underwaterActiveRef.current = fadeOut > 0.01;
          } else {
            underwaterOpacityRef.current = 1;
            underwaterActiveRef.current = true;
          }
        },
      });

      // Section 02: Reversible Entrepreneurs vs Businesses convergence
      ScrollTrigger.create({
        trigger: '#chapter-problem',
        start: 'top 82%',
        end: 'center 42%',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (Math.abs(p - lastProblemRef.current) >= 0.015 || p === 0 || p === 1) {
            lastProblemRef.current = p;
            setProblemConvergence(p);
          }
        },
      });

      // Section 03: Reversible 6-stage flowing current illumination
      ScrollTrigger.create({
        trigger: '#discovery-visualization-stage',
        start: 'top 86%',
        end: 'center 42%',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (Math.abs(p - lastFlowRef.current) >= 0.015 || p === 0 || p === 1) {
            lastFlowRef.current = p;
            setFlowProgress(p);
          }
        },
      });

      // Section 05: Reversible 7-level Evidence Ladder illumination
      ScrollTrigger.create({
        trigger: '#chapter-demand-pools',
        start: 'top 72%',
        end: 'bottom 76%',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (Math.abs(p - lastLadderRef.current) >= 0.015 || p === 0 || p === 1) {
            lastLadderRef.current = p;
            setLadderProgress(p);
          }
        },
      });

      // Section 06: Reversible Sprint metric counters
      ScrollTrigger.create({
        trigger: '#chapter-business-model',
        start: 'top 82%',
        end: 'center 52%',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (Math.abs(p - lastMetricRef.current) >= 0.015 || p === 0 || p === 1) {
            lastMetricRef.current = p;
            setMetricRevealProgress(p);
          }
        },
      });

      // Section 07: Reversible 5-phase Roadmap reveal
      ScrollTrigger.create({
        trigger: '#chapter-future',
        start: 'top 82%',
        end: 'center 48%',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (Math.abs(p - lastRoadmapRef.current) >= 0.015 || p === 0 || p === 1) {
            lastRoadmapRef.current = p;
            setRoadmapProgress(p);
          }
        },
      });
    }, rootRef);

    let scrollRaf = 0;
    const syncChapterState = () => {
      scrollRaf = 0;
      const scrollY = window.scrollY;
      const vh = window.innerHeight || 900;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      setScrollFraction(Math.min(1, Math.max(0, scrollY / maxScroll)));

      const tops = CHAPTERS.map((ch) => {
        const el = document.getElementById(ch.id);
        return el ? Math.round(el.getBoundingClientRect().top + scrollY) : 0;
      });
      const idx = resolveActiveChapterIndex(scrollY, vh, tops);
      setActiveChapterIdx(idx);
    };

    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(syncChapterState);
      }
    };

    syncChapterState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      ctx.revert();
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion, presentationMode]);

  // Presentation Mode atmospheric backdrop & animated transition orchestration
  useEffect(() => {
    if (!presentationMode) return;

    const pondLayer = pondLayerRef.current;
    const stageEl = presentationStageRef.current;
    const target = getPresentationAtmosphere(presentationIndex, CHAPTERS);
    const activeCh = CHAPTERS[presentationIndex] ?? CHAPTERS[0];

    if (pondLayer) {
      pondLayer.style.visibility = target.pondVisible ? 'visible' : 'hidden';
      pondLayer.style.opacity = target.pondVisible ? '1' : '0';
    }
    pondActiveRef.current = target.pondVisible;
    pondDiveProgressRef.current = target.pondDiveProgress;
    underwaterActiveRef.current = target.underwaterVisible;
    underwaterOpacityRef.current = target.underwaterOpacity;
    underwaterZoomRef.current = target.underwaterZoom;

    if (stageEl) {
      stageEl.scrollTop = 0;
      if (!reducedMotion) {
        gsap.fromTo(
          stageEl,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        );
      }
    }

    if (activeCh.id === 'chapter-how-it-works') {
      if (reducedMotion) {
        setPresentationFlowProgress(1);
      } else {
        const obj = { progress: 0 };
        const tween = gsap.to(obj, {
          progress: 1,
          duration: 1.05,
          delay: 0.15,
          ease: 'power2.out',
          onUpdate: () => setPresentationFlowProgress(obj.progress),
        });
        return () => {
          tween.kill();
        };
      }
    } else {
      setPresentationFlowProgress(target.signalTargetProgress);
    }
  }, [presentationMode, presentationIndex, reducedMotion]);

  // Mute / unmute any media elements if present
  useEffect(() => {
    document.querySelectorAll<HTMLMediaElement>('audio, video').forEach((media) => {
      media.muted = audioMuted;
    });
  }, [audioMuted]);

  const handleToggleFullscreen = useCallback(() => {
    if (!fullscreenSupported) return;
    fKeyTogglePendingRef.current = true;
    window.setTimeout(() => {
      fKeyTogglePendingRef.current = false;
    }, 350);

    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }, [fullscreenSupported]);

  const handleExitPresentation = useCallback(() => {
    const exitChapterId = CHAPTERS[presentationIndex]?.id ?? CHAPTERS[0].id;
    fullscreenInitiatedByPresentationRef.current = false;

    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }

    setPresentationMode(false);
    setEnvironmentPaused(false);
    setActiveChapterIdx(presentationIndex);

    requestAnimationFrame(() => {
      const targetEl = document.getElementById(exitChapterId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
      if (presentationIndex === 0 && pondLayerRef.current && heroWrapRef.current) {
        pondLayerRef.current.style.opacity = '1';
        pondLayerRef.current.style.visibility = 'visible';
        heroWrapRef.current.style.opacity = '1';
        heroWrapRef.current.style.transform = 'translate3d(0, 0, 0)';
        pondActiveRef.current = true;
        pondDiveProgressRef.current = 0;
        underwaterActiveRef.current = false;
        underwaterOpacityRef.current = 0;
      }
    });
  }, [presentationIndex]);

  const handleEnterPresentation = useCallback(() => {
    setPresentationIndex(activeChapterIdx);
    setPresentationMode(true);
    setEnvironmentPaused(false);
    if (fullscreenSupported && !document.fullscreenElement) {
      fullscreenInitiatedByPresentationRef.current = true;
      document.documentElement.requestFullscreen?.().catch(() => {
        fullscreenInitiatedByPresentationRef.current = false;
      });
    }
  }, [activeChapterIdx, fullscreenSupported]);

  // Sync fullscreen status and gracefully exit Presentation Mode if native Escape closes fullscreen
  useEffect(() => {
    const onFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (
        !active &&
        presentationMode &&
        fullscreenInitiatedByPresentationRef.current &&
        !fKeyTogglePendingRef.current
      ) {
        handleExitPresentation();
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [presentationMode, handleExitPresentation]);

  // Presentation Mode keyboard navigation
  useEffect(() => {
    if (!presentationMode) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      const action = resolvePresentationKeyAction(
        {
          key: e.key,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          altKey: e.altKey,
          targetTagName: targetEl?.tagName,
        },
        presentationIndex,
        CHAPTERS.length,
      );

      if (!action) return;

      if (
        e.key === 'ArrowRight' ||
        e.key === 'ArrowLeft' ||
        e.key === ' ' ||
        e.key === 'Home' ||
        e.key === 'End'
      ) {
        e.preventDefault();
      }

      switch (action.type) {
        case 'navigate':
          setPresentationIndex(action.index);
          break;
        case 'toggle-fullscreen':
          handleToggleFullscreen();
          break;
        case 'exit':
          handleExitPresentation();
          break;
        case 'toggle-pause':
          setEnvironmentPaused((prev) => !prev);
          break;
        case 'toggle-mute':
          setAudioMuted((prev) => !prev);
          break;
        case 'toggle-reduced-motion':
          handleToggleReducedMotion();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    presentationMode,
    presentationIndex,
    handleToggleFullscreen,
    handleExitPresentation,
    handleToggleReducedMotion,
  ]);

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const handleBeginJourney = () => {
    pondRef.current?.emitCenterRipple();
    if (presentationMode) {
      setPresentationIndex(1);
    } else {
      scrollToElement('chapter-problem');
    }
  };

  const handleReturnToOpening = () => {
    if (presentationMode) {
      setPresentationIndex(0);
      window.setTimeout(() => {
        pondRef.current?.emitCenterRipple();
      }, 200);
      return;
    }
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    window.setTimeout(() => {
      pondRef.current?.emitCenterRipple();
    }, 380);
  };

  const handleNavSelect = (section: NavSectionKey) => {
    const map: Record<NavSectionKey, string> = {
      problem: 'chapter-problem',
      process: 'chapter-how-it-works',
      ecosystem: 'chapter-ecosystem',
      demand: 'chapter-demand-pools',
      future: 'chapter-future',
    };
    scrollToElement(map[section]);
  };

  const currentIdx = presentationMode ? presentationIndex : activeChapterIdx;
  const activeChapter = CHAPTERS[currentIdx] ?? CHAPTERS[0];
  const activeMotionConfig = getAtmosphereConfig(activeChapter.atmosphere);

  const renderPresentationChapter = () => {
    switch (activeChapter.id) {
      case 'chapter-opening':
        return (
          <section
            id="chapter-opening"
            aria-label="Section 01: The Art of Discovery"
            className="pointer-events-none relative flex min-h-screen w-full items-center justify-center"
          >
            <HeroLockup onBeginJourney={handleBeginJourney} reducedMotion={reducedMotion} />
          </section>
        );
      case 'chapter-problem':
        return (
          <ProblemSection
            convergenceProgress={1}
            reducedMotion={reducedMotion}
            presentationStage
          />
        );
      case 'chapter-how-it-works':
        return (
          <HowKopiWorksSection
            flowProgress={presentationFlowProgress}
            reducedMotion={reducedMotion}
            presentationStage
          />
        );
      case 'chapter-ecosystem':
        return (
          <EcosystemSection
            reducedMotion={reducedMotion}
            paused={environmentPaused}
            presentationStage
          />
        );
      case 'chapter-demand-pools':
        return (
          <DemandPoolsSection
            ladderProgress={1}
            reducedMotion={reducedMotion}
            paused={environmentPaused}
            presentationStage
          />
        );
      case 'chapter-business-model':
        return (
          <BusinessModelSection
            metricRevealProgress={1}
            reducedMotion={reducedMotion}
            paused={environmentPaused}
            presentationStage
          />
        );
      case 'chapter-future':
        return (
          <FutureSection
            roadmapProgress={1}
            onReturnToOpening={handleReturnToOpening}
            reducedMotion={reducedMotion}
            paused={environmentPaused}
            presentationStage
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={rootRef}
      data-active-chapter={activeChapter.id}
      data-presentation-mode={presentationMode ? 'true' : 'false'}
      data-presentation-slide={String(currentIdx + 1)}
      data-total-chapters={String(CHAPTERS.length)}
      data-animation-paused={environmentPaused ? 'true' : 'false'}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      data-audio-muted={audioMuted ? 'true' : 'false'}
      className="relative min-h-screen w-full bg-[#061c1a] text-[#f6f1e7]"
    >
      {/* Layer 0: Interactive WebGL Koi Pond (Section 01) */}
      <div ref={pondLayerRef} className="fixed inset-0 z-0">
        <PondCanvas
          ref={pondRef}
          scrollProgressRef={pondDiveProgressRef}
          pondActiveRef={pondActiveRef}
          reducedMotion={reducedMotion}
          paused={environmentPaused}
        />
      </div>

      {/* Layer 1: Underwater World Backdrop (Sections 02–06) */}
      <UnderwaterBackdrop
        activeRef={underwaterActiveRef}
        opacityRef={underwaterOpacityRef}
        zoomRef={underwaterZoomRef}
        reducedMotion={reducedMotion}
        paused={environmentPaused}
      />

      {!presentationMode && (
        <>
          <EditorialHeader
            onSelectSection={handleNavSelect}
            onResetTop={handleReturnToOpening}
            onEnterPresentation={handleEnterPresentation}
            surfaceTheme={activeChapter.theme}
            activeNav={activeChapter.navKey}
          />

          <ChapterProgressRail
            activeIndex={activeChapterIdx}
            scrollFraction={scrollFraction}
            surfaceTheme={activeChapter.theme}
            onSelectChapter={scrollToElement}
            reducedMotion={reducedMotion}
            onToggleReducedMotion={handleToggleReducedMotion}
          />
        </>
      )}

      {presentationMode ? (
        <>
          <main
            aria-label={`Presentation section ${currentIdx + 1}: ${activeChapter.title}`}
            className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
          >
            <div
              ref={presentationStageRef}
              style={{
                backgroundColor:
                  activeMotionConfig.usesPondCanvas || activeMotionConfig.usesUnderwaterBackdrop
                    ? 'transparent'
                    : activeMotionConfig.bgColor,
              }}
              className={`h-full w-full overflow-y-auto ${
                presentationIndex === 0 ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              {renderPresentationChapter()}
            </div>
          </main>

          <PresentationBar
            currentIndex={presentationIndex}
            surfaceTheme={activeChapter.theme}
            isFullscreen={isFullscreen}
            fullscreenSupported={fullscreenSupported}
            isPaused={environmentPaused}
            reducedMotion={reducedMotion}
            onPrev={() => setPresentationIndex((prev) => Math.max(0, prev - 1))}
            onNext={() =>
              setPresentationIndex((prev) => Math.min(CHAPTERS.length - 1, prev + 1))
            }
            onSelectIndex={(idx) => setPresentationIndex(idx)}
            onTogglePause={() => setEnvironmentPaused((prev) => !prev)}
            onToggleReducedMotion={handleToggleReducedMotion}
            onToggleFullscreen={handleToggleFullscreen}
            onExit={handleExitPresentation}
          />
        </>
      ) : (
        <main className="relative z-10 w-full">
          {/* Section 01: The Art of Discovery */}
          <section
            id="chapter-opening"
            aria-label="Section 01: The Art of Discovery"
            className="pointer-events-none relative min-h-[112vh] w-full"
          >
            <div ref={heroWrapRef} className="sticky top-0 min-h-screen w-full">
              <HeroLockup onBeginJourney={handleBeginJourney} reducedMotion={reducedMotion} />
            </div>
          </section>

          {/* Section 02: The Problem */}
          <ProblemSection
            convergenceProgress={problemConvergence}
            reducedMotion={reducedMotion}
          />

          {/* Section 03: How Kopi Works */}
          <HowKopiWorksSection
            flowProgress={flowProgress}
            reducedMotion={reducedMotion}
          />

          {/* Section 04: The Kopi Ecosystem */}
          <EcosystemSection
            reducedMotion={reducedMotion}
            paused={environmentPaused}
          />

          {/* Section 05: Demand Pools & Real Validation */}
          <DemandPoolsSection
            ladderProgress={ladderProgress}
            reducedMotion={reducedMotion}
            paused={environmentPaused}
          />

          {/* Section 06: Business Model & Commercial Validation */}
          <BusinessModelSection
            metricRevealProgress={metricRevealProgress}
            reducedMotion={reducedMotion}
            paused={environmentPaused}
          />

          {/* Section 07: The Future of Kopi */}
          <FutureSection
            roadmapProgress={roadmapProgress}
            onReturnToOpening={handleReturnToOpening}
            reducedMotion={reducedMotion}
            paused={environmentPaused}
          />
        </main>
      )}
    </div>
  );
}
