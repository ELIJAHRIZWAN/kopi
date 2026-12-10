import { getAtmosphereConfig } from './chapterMotion';
import { CHAPTERS, type ChapterMeta } from './chapters';

export type PresentationKeyAction =
  | { readonly type: 'navigate'; readonly index: number }
  | { readonly type: 'toggle-fullscreen' }
  | { readonly type: 'exit' }
  | { readonly type: 'toggle-pause' }
  | { readonly type: 'toggle-mute' }
  | { readonly type: 'toggle-reduced-motion' };

export interface KeyInputEventLike {
  readonly key: string;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly altKey?: boolean;
  readonly targetTagName?: string;
}

export function resolvePresentationKeyAction(
  event: KeyInputEventLike,
  currentIndex: number,
  totalChapters: number,
): PresentationKeyAction | null {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return null;
  }

  const tag = (event.targetTagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return null;
  }

  if (totalChapters <= 0) return null;

  switch (event.key) {
    case 'ArrowRight':
    case ' ':
    case 'Spacebar': {
      const next = Math.min(totalChapters - 1, currentIndex + 1);
      return { type: 'navigate', index: next };
    }
    case 'ArrowLeft': {
      const prev = Math.max(0, currentIndex - 1);
      return { type: 'navigate', index: prev };
    }
    case 'Home':
      return { type: 'navigate', index: 0 };
    case 'End':
      return { type: 'navigate', index: totalChapters - 1 };
    case 'f':
    case 'F':
      return { type: 'toggle-fullscreen' };
    case 'Escape':
      return { type: 'exit' };
    case 'p':
    case 'P':
      return { type: 'toggle-pause' };
    case 'm':
    case 'M':
      return { type: 'toggle-mute' };
    case 'r':
    case 'R':
      return { type: 'toggle-reduced-motion' };
    default:
      return null;
  }
}

export interface PresentationAtmosphere {
  readonly pondVisible: boolean;
  readonly pondDiveProgress: number;
  readonly underwaterVisible: boolean;
  readonly underwaterOpacity: number;
  readonly underwaterZoom: number;
  readonly signalTargetProgress: number;
  readonly atmosphereKind: ChapterMeta['atmosphere'];
}

export function getPresentationAtmosphere(
  chapterIndex: number,
  chapters: readonly ChapterMeta[] = CHAPTERS,
): PresentationAtmosphere {
  const safeIndex = Math.max(0, Math.min(chapters.length - 1, chapterIndex));
  const chapter = chapters[safeIndex] ?? chapters[0];
  const preset = getAtmosphereConfig(chapter.atmosphere);

  const isFlowSection = chapter.id === 'chapter-how-it-works';
  const zoomOffset = isFlowSection ? 1.08 : preset.underwaterZoom;

  return {
    pondVisible: preset.usesPondCanvas,
    pondDiveProgress: preset.usesPondCanvas ? 0 : 1,
    underwaterVisible: preset.usesUnderwaterBackdrop,
    underwaterOpacity: preset.usesUnderwaterBackdrop ? 1 : 0,
    underwaterZoom: zoomOffset,
    signalTargetProgress: isFlowSection ? 1 : chapter.atmosphere === 'underwater-currents' ? 0 : 1,
    atmosphereKind: chapter.atmosphere,
  };
}
