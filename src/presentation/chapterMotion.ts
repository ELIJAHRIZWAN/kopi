export type AtmosphereKind =
  | 'pond-surface'
  | 'underwater-currents'
  | 'underwater-flow'
  | 'underwater-ecosystem'
  | 'emerald-ripples'
  | 'underwater-sprints'
  | 'emerald-to-sunrise';

export interface ChapterMotionConfig {
  readonly atmosphere: AtmosphereKind;
  readonly theme: 'dark' | 'light';
  readonly bgColor: string;
  readonly parallaxStrength: number;
  readonly particleDensity: number;
  readonly lightAngleDeg: number;
  readonly primaryTint: string;
  readonly secondaryTint: string;
  readonly accentGlow: string;
  readonly driftSpeed: number;
  readonly hasWindowLight: boolean;
  readonly hasBotanicalShadow: boolean;
  readonly hasOrbitalVectors: boolean;
  readonly hasNetworkRipples: boolean;
  readonly usesPondCanvas: boolean;
  readonly usesUnderwaterBackdrop: boolean;
  readonly underwaterZoom: number;
}

export const ATMOSPHERE_PRESETS: Record<AtmosphereKind, ChapterMotionConfig> = {
  'pond-surface': {
    atmosphere: 'pond-surface',
    theme: 'dark',
    bgColor: '#061c1a',
    parallaxStrength: 0.45,
    particleDensity: 0,
    lightAngleDeg: 138,
    primaryTint: 'rgba(245, 208, 138, 0.16)',
    secondaryTint: 'rgba(32, 108, 96, 0.25)',
    accentGlow: '#f5d08a',
    driftSpeed: 1.0,
    hasWindowLight: false,
    hasBotanicalShadow: false,
    hasOrbitalVectors: false,
    hasNetworkRipples: false,
    usesPondCanvas: true,
    usesUnderwaterBackdrop: false,
    underwaterZoom: 1.02,
  },
  'underwater-currents': {
    atmosphere: 'underwater-currents',
    theme: 'dark',
    bgColor: '#041b19',
    parallaxStrength: 0.72,
    particleDensity: 32,
    lightAngleDeg: 155,
    primaryTint: 'rgba(246, 214, 138, 0.22)',
    secondaryTint: 'rgba(130, 214, 194, 0.16)',
    accentGlow: '#f5d08a',
    driftSpeed: 1.0,
    hasWindowLight: false,
    hasBotanicalShadow: false,
    hasOrbitalVectors: false,
    hasNetworkRipples: false,
    usesPondCanvas: false,
    usesUnderwaterBackdrop: true,
    underwaterZoom: 1.05,
  },
  'underwater-flow': {
    atmosphere: 'underwater-flow',
    theme: 'dark',
    bgColor: '#041b19',
    parallaxStrength: 0.75,
    particleDensity: 36,
    lightAngleDeg: 148,
    primaryTint: 'rgba(245, 208, 138, 0.24)',
    secondaryTint: 'rgba(142, 214, 198, 0.18)',
    accentGlow: '#f5d08a',
    driftSpeed: 1.08,
    hasWindowLight: false,
    hasBotanicalShadow: false,
    hasOrbitalVectors: false,
    hasNetworkRipples: false,
    usesPondCanvas: false,
    usesUnderwaterBackdrop: true,
    underwaterZoom: 1.07,
  },
  'underwater-ecosystem': {
    atmosphere: 'underwater-ecosystem',
    theme: 'dark',
    bgColor: '#041b19',
    parallaxStrength: 0.62,
    particleDensity: 18,
    lightAngleDeg: 136,
    primaryTint: 'rgba(245, 208, 138, 0.14)',
    secondaryTint: 'rgba(142, 214, 198, 0.13)',
    accentGlow: '#f5d08a',
    driftSpeed: 0.72,
    hasWindowLight: false,
    hasBotanicalShadow: true,
    hasOrbitalVectors: true,
    hasNetworkRipples: false,
    usesPondCanvas: false,
    usesUnderwaterBackdrop: true,
    underwaterZoom: 1.08,
  },
  'emerald-ripples': {
    atmosphere: 'emerald-ripples',
    theme: 'dark',
    bgColor: '#041b19',
    parallaxStrength: 0.65,
    particleDensity: 20,
    lightAngleDeg: 142,
    primaryTint: 'rgba(142, 214, 198, 0.14)',
    secondaryTint: 'rgba(245, 208, 138, 0.10)',
    accentGlow: '#8ed6c6',
    driftSpeed: 0.85,
    hasWindowLight: false,
    hasBotanicalShadow: true,
    hasOrbitalVectors: false,
    hasNetworkRipples: true,
    usesPondCanvas: false,
    usesUnderwaterBackdrop: true,
    underwaterZoom: 1.09,
  },
  'underwater-sprints': {
    atmosphere: 'underwater-sprints',
    theme: 'dark',
    bgColor: '#041b19',
    parallaxStrength: 0.56,
    particleDensity: 16,
    lightAngleDeg: 146,
    primaryTint: 'rgba(245, 208, 138, 0.16)',
    secondaryTint: 'rgba(142, 214, 198, 0.12)',
    accentGlow: '#f5d08a',
    driftSpeed: 0.68,
    hasWindowLight: false,
    hasBotanicalShadow: true,
    hasOrbitalVectors: false,
    hasNetworkRipples: false,
    usesPondCanvas: false,
    usesUnderwaterBackdrop: true,
    underwaterZoom: 1.1,
  },
  'emerald-to-sunrise': {
    atmosphere: 'emerald-to-sunrise',
    theme: 'dark',
    bgColor: '#0a1f1c',
    parallaxStrength: 0.68,
    particleDensity: 22,
    lightAngleDeg: 162,
    primaryTint: 'rgba(250, 224, 174, 0.34)',
    secondaryTint: 'rgba(142, 214, 198, 0.18)',
    accentGlow: '#f5d08a',
    driftSpeed: 0.86,
    hasWindowLight: false,
    hasBotanicalShadow: true,
    hasOrbitalVectors: false,
    hasNetworkRipples: false,
    usesPondCanvas: false,
    usesUnderwaterBackdrop: false,
    underwaterZoom: 1.08,
  },
};

export function getAtmosphereConfig(kind: AtmosphereKind): ChapterMotionConfig {
  return ATMOSPHERE_PRESETS[kind];
}
