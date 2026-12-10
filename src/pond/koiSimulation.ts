export const POND_IMAGE_WIDTH = 1672;
export const POND_IMAGE_HEIGHT = 941;
export const POND_ASPECT = POND_IMAGE_WIDTH / POND_IMAGE_HEIGHT;

export const KOI_SPRITE_SHEET_WIDTH = 1774;
export const KOI_SPRITE_SHEET_HEIGHT = 887;

export interface SpriteCrop {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Exact pixel bounding boxes for the 4 transparent koi sprites in image_12328888.png.
 * Head points UP (top of crop), caudal tail points DOWN (bottom of crop).
 */
export const KOI_SPRITE_CROPS: readonly SpriteCrop[] = [
  { id: 'kohaku', name: 'Kohaku Koi', x: 35, y: 16, width: 395, height: 860 },
  { id: 'yamabuki', name: 'Yamabuki Ogon Koi', x: 470, y: 16, width: 395, height: 860 },
  { id: 'showa', name: 'Showa Sanke Koi', x: 903, y: 16, width: 398, height: 860 },
  { id: 'tancho', name: 'Tancho Koi', x: 1342, y: 16, width: 398, height: 860 },
] as const;

export interface CoverUvTransform {
  /** Portion of the pond texture width visible on screen (0..1]. */
  readonly visibleWidth: number;
  /** Portion of the pond texture height visible on screen (0..1]. */
  readonly visibleHeight: number;
  /** Left U edge in pond texture coordinates. */
  readonly offsetX: number;
  /** Bottom V edge in pond texture coordinates. */
  readonly offsetY: number;
}

/**
 * Computes an object-fit: cover UV crop for mapping the 1672x941 pond texture
 * onto any viewport aspect ratio without distortion.
 */
export function computeCoverUvTransform(
  viewportWidth: number,
  viewportHeight: number,
  imageAspect: number = POND_ASPECT,
): CoverUvTransform {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);
  const viewAspect = safeW / safeH;

  if (viewAspect >= imageAspect) {
    // Viewport is wider than pond: full width visible, crop top/bottom symmetrically
    const visibleHeight = imageAspect / viewAspect;
    return {
      visibleWidth: 1,
      visibleHeight,
      offsetX: 0,
      offsetY: (1 - visibleHeight) * 0.5,
    };
  }

  // Viewport is narrower (e.g. tablet/mobile): full height visible, crop left/right
  const visibleWidth = viewAspect / imageAspect;
  return {
    visibleWidth,
    visibleHeight: 1,
    offsetX: (1 - visibleWidth) * 0.5,
    offsetY: 0,
  };
}

/**
 * Maps screen pointer coordinates (relative to viewport rect) into pond UV space [0..1]^2
 * with v=0 at bottom and v=1 at top (matching Three.js UV convention).
 */
export function screenToPondUv(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  cover: CoverUvTransform,
): { u: number; v: number } {
  const nx = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
  const ny = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
  const u = cover.offsetX + nx * cover.visibleWidth;
  const v = cover.offsetY + (1 - ny) * cover.visibleHeight;
  return { u, v };
}

export interface KoiState {
  id: string;
  spriteIndex: number;
  /** Pond UV position in [0..1] (v=0 bottom, v=1 top). */
  x: number;
  y: number;
  /** Heading in radians (0 = +X right, PI/2 = +Y up). */
  heading: number;
  /** Current swimming speed in pond-height units per second. */
  speed: number;
  baseSpeed: number;
  /** Sprite visual length in pond-height units. */
  length: number;
  /** Submerged depth factor (0 = shallow surface, 1 = deep emerald). */
  depth: number;
  /** Cumulative tail-swim phase in radians. */
  swimPhase: number;
  /** Smoothed angular curvature (-1..1) used to bend spine during turns. */
  turnBend: number;
  /** Orbit target center & preferred clockwise/counter-clockwise direction. */
  orbitCenterX: number;
  orbitCenterY: number;
  orbitRadiusX: number;
  orbitRadiusY: number;
  orbitAngle: number;
  orbitDirection: 1 | -1;
  /** Temporary excitement boost from nearby cursor/ripple interaction (0..1). */
  alertness: number;
}

export interface PointerInfluence {
  x: number;
  y: number;
  active: boolean;
  /** Optional impulse timestamp/strength when user clicks near fish. */
  pulseX: number;
  pulseY: number;
  pulseStrength: number;
}

export interface PetalState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  angularVelocity: number;
  scale: number;
  tint: number;
  phase: number;
}

function wrapAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Checks whether a pond UV point lies near the corner boulders/foliage obstacles
 * in image_dbbd0818.png so koi steer cleanly through the open emerald water.
 */
export function computeObstacleRepulsion(x: number, y: number): { fx: number; fy: number } {
  let fx = 0;
  let fy = 0;

  // Obstacle discs [centerX, centerY, radius] representing corner rocks & dense lotus clusters
  const obstacles: readonly [number, number, number][] = [
    [0.08, 0.88, 0.16], // top-left lotus & rock
    [0.04, 0.21, 0.16], // bottom-left mossy boulder
    [0.95, 0.72, 0.14], // right mossy boulder & maple
    [0.86, 0.11, 0.19], // bottom-right lotus & boulder
    [0.64, 0.04, 0.11], // bottom-right-center rock edge
  ];

  for (let i = 0; i < obstacles.length; i++) {
    const [ox, oy, radius] = obstacles[i];
    const dx = (x - ox) * POND_ASPECT;
    const dy = y - oy;
    const dist = Math.hypot(dx, dy);
    if (dist < radius && dist > 1e-4) {
      const push = ((radius - dist) / radius) * 2.2;
      fx += (dx / dist) * push;
      fy += (dy / dist) * push;
    }
  }

  // Soft outer pond margin containment
  const marginX = 0.14;
  const marginY = 0.13;
  if (x < marginX) fx += (marginX - x) * 5.0;
  if (x > 1 - marginX) fx -= (x - (1 - marginX)) * 5.0;
  if (y < marginY) fy += (marginY - y) * 5.0;
  if (y > 1 - marginY) fy -= (y - (1 - marginY)) * 5.0;

  return { fx, fy };
}

export function createInitialKoiStates(cover?: CoverUvTransform): KoiState[] {
  // Keep orbits balanced inside visible frame on both wide desktop and portrait mobile
  const narrow = cover ? cover.visibleWidth < 0.72 : false;
  const rxScale = narrow ? 0.38 : 1.0;
  const lengthScale = narrow ? 0.82 : 1.0;

  const configs: Array<{
    id: string;
    spriteIndex: number;
    orbitCenterX: number;
    orbitCenterY: number;
    orbitRadiusX: number;
    orbitRadiusY: number;
    orbitAngle: number;
    orbitDirection: 1 | -1;
    baseSpeed: number;
    length: number;
    depth: number;
    swimPhase: number;
  }> = [
    {
      id: 'koi-kohaku',
      spriteIndex: 0,
      orbitCenterX: narrow ? 0.55 : 0.68,
      orbitCenterY: 0.62,
      orbitRadiusX: 0.14 * rxScale,
      orbitRadiusY: 0.16,
      orbitAngle: 0.75,
      orbitDirection: -1,
      baseSpeed: 0.046,
      length: 0.25 * lengthScale,
      depth: 0.30,
      swimPhase: 0.2,
    },
    {
      id: 'koi-yamabuki',
      spriteIndex: 1,
      orbitCenterX: narrow ? 0.45 : 0.25,
      orbitCenterY: 0.43,
      orbitRadiusX: 0.11 * rxScale,
      orbitRadiusY: 0.14,
      orbitAngle: 2.55,
      orbitDirection: 1,
      baseSpeed: 0.042,
      length: 0.23 * lengthScale,
      depth: 0.24,
      swimPhase: 2.1,
    },
    {
      id: 'koi-showa',
      spriteIndex: 2,
      orbitCenterX: narrow ? 0.52 : 0.48,
      orbitCenterY: 0.25,
      orbitRadiusX: 0.18 * rxScale,
      orbitRadiusY: 0.11,
      orbitAngle: 4.95,
      orbitDirection: -1,
      baseSpeed: 0.039,
      length: 0.24 * lengthScale,
      depth: 0.52,
      swimPhase: 3.9,
    },
    {
      id: 'koi-tancho',
      spriteIndex: 3,
      orbitCenterX: narrow ? 0.46 : 0.34,
      orbitCenterY: 0.72,
      orbitRadiusX: 0.13 * rxScale,
      orbitRadiusY: 0.12,
      orbitAngle: 3.65,
      orbitDirection: 1,
      baseSpeed: 0.044,
      length: 0.22 * lengthScale,
      depth: 0.34,
      swimPhase: 5.2,
    },
  ];

  return configs.map((cfg) => {
    const x = cfg.orbitCenterX + Math.cos(cfg.orbitAngle) * cfg.orbitRadiusX;
    const y = cfg.orbitCenterY + Math.sin(cfg.orbitAngle) * cfg.orbitRadiusY;
    const tx = -Math.sin(cfg.orbitAngle) * cfg.orbitRadiusX * cfg.orbitDirection * POND_ASPECT;
    const ty = Math.cos(cfg.orbitAngle) * cfg.orbitRadiusY * cfg.orbitDirection;
    const heading = Math.atan2(ty, tx);

    return {
      ...cfg,
      x,
      y,
      heading,
      speed: cfg.baseSpeed,
      turnBend: 0,
      alertness: 0,
    };
  });
}

/**
 * Advances all koi states by dt seconds with natural articulated steering,
 * inter-fish separation, boulder/shore avoidance, and subtle cursor reactivity.
 */
export function stepKoiStates(
  kois: KoiState[],
  dt: number,
  pointer: PointerInfluence,
  reducedMotion: boolean,
): void {
  const clampedDt = Math.min(Math.max(dt, 0), 0.1);
  if (clampedDt <= 0) return;

  const motionScale = reducedMotion ? 0.24 : 1.0;

  for (let i = 0; i < kois.length; i++) {
    const koi = kois[i];

    // Advance gentle elliptical guide point along the pond basin
    const angularSpeed = (koi.baseSpeed / Math.max(0.08, koi.orbitRadiusY)) * 0.65 * motionScale;
    koi.orbitAngle += koi.orbitDirection * angularSpeed * clampedDt;

    const targetX = koi.orbitCenterX + Math.cos(koi.orbitAngle) * koi.orbitRadiusX;
    const targetY = koi.orbitCenterY + Math.sin(koi.orbitAngle) * koi.orbitRadiusY;

    // Desired vector in aspect-corrected metric space
    let steerX = (targetX - koi.x) * POND_ASPECT * 1.35;
    let steerY = (targetY - koi.y) * 1.35;

    // Add tangent momentum so motion feels gliding rather than circling a point
    const tanX = -Math.sin(koi.orbitAngle) * koi.orbitDirection * POND_ASPECT * 0.45;
    const tanY = Math.cos(koi.orbitAngle) * koi.orbitDirection * 0.45;
    steerX += tanX;
    steerY += tanY;

    // Obstacle / shoreline avoidance
    const obs = computeObstacleRepulsion(koi.x, koi.y);
    steerX += obs.fx;
    steerY += obs.fy;

    // Strong, graceful separation between koi so silhouettes never overlap
    for (let j = 0; j < kois.length; j++) {
      if (i === j) continue;
      const other = kois[j];
      const dx = (koi.x - other.x) * POND_ASPECT;
      const dy = koi.y - other.y;
      const dist = Math.hypot(dx, dy);
      const minSep = (koi.length + other.length) * 0.92;
      if (dist < minSep && dist > 1e-4) {
        const push = ((minSep - dist) / minSep) * 2.8;
        steerX += (dx / dist) * push;
        steerY += (dy / dist) * push;
      }
    }

    // Subtle cursor / click reaction: koi gently glide away when pointer approaches closely
    let targetAlertness = 0;
    if (pointer.active) {
      const dx = (koi.x - pointer.x) * POND_ASPECT;
      const dy = koi.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      const reactRadius = 0.24;
      if (dist < reactRadius && dist > 1e-4) {
        const proximity = 1 - dist / reactRadius;
        steerX += (dx / dist) * proximity * 1.85;
        steerY += (dy / dist) * proximity * 1.85;
        targetAlertness = Math.max(targetAlertness, proximity * 0.75);
      }
    }

    if (pointer.pulseStrength > 0.01) {
      const dx = (koi.x - pointer.pulseX) * POND_ASPECT;
      const dy = koi.y - pointer.pulseY;
      const dist = Math.hypot(dx, dy);
      const pulseRadius = 0.36;
      if (dist < pulseRadius && dist > 1e-4) {
        const impulse = (1 - dist / pulseRadius) * pointer.pulseStrength;
        steerX += (dx / dist) * impulse * 2.4;
        steerY += (dy / dist) * impulse * 2.4;
        targetAlertness = Math.max(targetAlertness, impulse);
      }
    }

    koi.alertness += (targetAlertness - koi.alertness) * Math.min(1, clampedDt * 3.5);

    // Turn smoothly toward desired steering direction
    const desiredHeading = Math.atan2(steerY, steerX);
    const angleDiff = wrapAngle(desiredHeading - koi.heading);
    const maxTurnRate = 1.65 * motionScale;
    const turnDelta = Math.max(
      -maxTurnRate * clampedDt,
      Math.min(maxTurnRate * clampedDt, angleDiff * Math.min(1, clampedDt * 2.6)),
    );
    koi.heading = wrapAngle(koi.heading + turnDelta);

    // Smooth spinal bend proportional to turning rate
    const targetBend = Math.max(-1, Math.min(1, angleDiff * 0.85));
    koi.turnBend += (targetBend - koi.turnBend) * Math.min(1, clampedDt * 5.0);

    // Natural speed modulation (accelerates slightly when turning away or alerted)
    const targetSpeed = koi.baseSpeed * (1 + koi.alertness * 0.95) * motionScale;
    koi.speed += (targetSpeed - koi.speed) * Math.min(1, clampedDt * 3.0);

    // Integrate position in pond UV space
    const vx = (Math.cos(koi.heading) * koi.speed) / POND_ASPECT;
    const vy = Math.sin(koi.heading) * koi.speed;
    koi.x = Math.min(0.92, Math.max(0.08, koi.x + vx * clampedDt));
    koi.y = Math.min(0.92, Math.max(0.08, koi.y + vy * clampedDt));

    // Advance articulated swimming undulation phase proportional to velocity
    const swimFreq = 3.2 + koi.speed * 34.0;
    koi.swimPhase += swimFreq * clampedDt * (reducedMotion ? 0.35 : 1.0);
  }
}

export function createInitialPetals(): PetalState[] {
  const seeds = [
    { x: 0.21, y: 0.76, scale: 0.019, tint: 0.45, phase: 0.4 },
    { x: 0.17, y: 0.34, scale: 0.016, tint: 0.72, phase: 1.7 },
    { x: 0.77, y: 0.64, scale: 0.018, tint: 0.55, phase: 2.9 },
    { x: 0.74, y: 0.25, scale: 0.017, tint: 0.85, phase: 4.1 },
    { x: 0.27, y: 0.20, scale: 0.015, tint: 0.65, phase: 5.3 },
    { x: 0.67, y: 0.82, scale: 0.017, tint: 0.40, phase: 0.9 },
  ];

  return seeds.map((s, idx) => ({
    x: s.x,
    y: s.y,
    vx: 0.0022 * (idx % 2 === 0 ? 1 : -0.7),
    vy: -0.0014 * (idx % 3 === 0 ? 1 : 0.6),
    rotation: idx * 1.1,
    angularVelocity: (idx % 2 === 0 ? 1 : -1) * 0.08,
    scale: s.scale,
    tint: s.tint,
    phase: s.phase,
  }));
}

export function stepPetals(
  petals: PetalState[],
  dt: number,
  elapsed: number,
  pointer: PointerInfluence,
  reducedMotion: boolean,
): void {
  const clampedDt = Math.min(Math.max(dt, 0), 0.1);
  if (clampedDt <= 0) return;

  const motionScale = reducedMotion ? 0.2 : 1.0;

  for (let i = 0; i < petals.length; i++) {
    const p = petals[i];
    const breezeX = Math.sin(elapsed * 0.28 + p.phase) * 0.0022;
    const breezeY = Math.cos(elapsed * 0.23 + p.phase * 1.3) * 0.0018;

    p.vx += (breezeX - p.vx) * Math.min(1, clampedDt * 0.6);
    p.vy += (breezeY - p.vy) * Math.min(1, clampedDt * 0.6);

    if (pointer.pulseStrength > 0.05) {
      const dx = (p.x - pointer.pulseX) * POND_ASPECT;
      const dy = p.y - pointer.pulseY;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.25 && dist > 1e-4) {
        const push = (1 - dist / 0.25) * pointer.pulseStrength * 0.028;
        p.vx += (dx / dist) * push;
        p.vy += (dy / dist) * push;
      }
    }

    p.x += p.vx * clampedDt * motionScale;
    p.y += p.vy * clampedDt * motionScale;
    p.rotation += p.angularVelocity * clampedDt * motionScale;

    // Gentle wrap across pond surface
    if (p.x < 0.08) p.x = 0.90;
    if (p.x > 0.92) p.x = 0.10;
    if (p.y < 0.08) p.y = 0.90;
    if (p.y > 0.92) p.y = 0.10;
  }
}

export interface RippleEvent {
  u: number;
  v: number;
  startTime: number;
  strength: number;
}

export const MAX_RIPPLES = 16;
export const RIPPLE_MAX_AGE_SECONDS = 3.8;

/**
 * Fixed-capacity ripple ring buffer for real-time water disturbance shaders.
 */
export class RippleManager {
  private readonly slots: RippleEvent[] = [];
  private writeIndex = 0;
  private lastWakeU = -1;
  private lastWakeV = -1;
  private lastWakeTime = -10;
  public totalEmitted = 0;

  constructor() {
    for (let i = 0; i < MAX_RIPPLES; i++) {
      this.slots.push({ u: -10, v: -10, startTime: -100, strength: 0 });
    }
  }

  emitWake(u: number, v: number, time: number, strength = 0.36): boolean {
    const dist = Math.hypot((u - this.lastWakeU) * POND_ASPECT, v - this.lastWakeV);
    if (this.lastWakeU >= 0 && dist < 0.024 && time - this.lastWakeTime < 0.085) {
      return false;
    }
    this.lastWakeU = u;
    this.lastWakeV = v;
    this.lastWakeTime = time;
    this.push(u, v, time, strength);
    return true;
  }

  emitClick(u: number, v: number, time: number, strength = 1.0): void {
    this.push(u, v, time, strength);
  }

  private push(u: number, v: number, startTime: number, strength: number): void {
    const slot = this.slots[this.writeIndex];
    slot.u = u;
    slot.v = v;
    slot.startTime = startTime;
    slot.strength = strength;
    this.writeIndex = (this.writeIndex + 1) % MAX_RIPPLES;
    this.totalEmitted++;
  }

  /**
   * Writes ripple vec4 uniforms (u, v, startTime, strength) into a pre-allocated Float32Array.
   */
  writeUniformBuffer(out: Float32Array, currentTime: number): number {
    let activeCount = 0;
    for (let i = 0; i < MAX_RIPPLES; i++) {
      const slot = this.slots[i];
      const age = currentTime - slot.startTime;
      const alive = slot.strength > 0 && age >= 0 && age < RIPPLE_MAX_AGE_SECONDS;
      const base = i * 4;
      if (alive) {
        out[base] = slot.u;
        out[base + 1] = slot.v;
        out[base + 2] = slot.startTime;
        out[base + 3] = slot.strength;
        activeCount++;
      } else {
        out[base] = -10;
        out[base + 1] = -10;
        out[base + 2] = -100;
        out[base + 3] = 0;
      }
    }
    return activeCount;
  }
}
