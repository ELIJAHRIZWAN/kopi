import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KOI_SPRITE_CROPS,
  MAX_RIPPLES,
  POND_ASPECT,
  RIPPLE_MAX_AGE_SECONDS,
  RippleManager,
  computeCoverUvTransform,
  computeObstacleRepulsion,
  createInitialKoiStates,
  createInitialPetals,
  screenToPondUv,
  stepKoiStates,
  stepPetals,
} from './koiSimulation';

test('sprite crops define 4 distinct non-overlapping koi rectangles', () => {
  assert.equal(KOI_SPRITE_CROPS.length, 4);
  for (let i = 1; i < KOI_SPRITE_CROPS.length; i++) {
    const prev = KOI_SPRITE_CROPS[i - 1];
    const curr = KOI_SPRITE_CROPS[i];
    assert.ok(prev.x + prev.width < curr.x, 'sprites should not overlap horizontally');
  }
});

test('computeCoverUvTransform preserves aspect ratio on wide and portrait viewports', () => {
  const desktop = computeCoverUvTransform(1440, 900);
  assert.ok(desktop.visibleWidth > 0 && desktop.visibleWidth <= 1);
  assert.equal(desktop.visibleHeight, 1);

  const ultrawide = computeCoverUvTransform(2560, 900);
  assert.equal(ultrawide.visibleWidth, 1);
  assert.ok(ultrawide.visibleHeight < 1);

  const mobile = computeCoverUvTransform(390, 844);
  assert.equal(mobile.visibleHeight, 1);
  assert.ok(mobile.visibleWidth < 0.35);
  assert.ok(Math.abs(mobile.offsetX * 2 + mobile.visibleWidth - 1) < 1e-6);
});

test('screenToPondUv maps center of viewport to center of pond', () => {
  const cover = computeCoverUvTransform(1440, 900, POND_ASPECT);
  const center = screenToPondUv(
    720,
    450,
    { left: 0, top: 0, width: 1440, height: 900 },
    cover,
  );
  assert.ok(Math.abs(center.u - 0.5) < 1e-6);
  assert.ok(Math.abs(center.v - 0.5) < 1e-6);
});

test('stepKoiStates advances fish smoothly within pond bounds without NaNs', () => {
  const kois = createInitialKoiStates();
  const initialPositions = kois.map((k) => ({ x: k.x, y: k.y }));

  for (let step = 0; step < 120; step++) {
    stepKoiStates(
      kois,
      0.016,
      { x: 0.5, y: 0.5, active: false, pulseX: 0.5, pulseY: 0.5, pulseStrength: 0 },
      false,
    );
  }

  kois.forEach((k, idx) => {
    assert.ok(Number.isFinite(k.x) && Number.isFinite(k.y) && Number.isFinite(k.heading));
    assert.ok(k.x >= 0.08 && k.x <= 0.92);
    assert.ok(k.y >= 0.08 && k.y <= 0.92);
    const moved = Math.hypot(k.x - initialPositions[idx].x, k.y - initialPositions[idx].y);
    assert.ok(moved > 0.005, `koi ${k.id} should swim smoothly forward`);
  });
});

test('koi react to close cursor impulse and reducedMotion slows swimming', () => {
  const normal = createInitialKoiStates();
  const reduced = createInitialKoiStates();

  const targetKoi = normal[0];
  stepKoiStates(
    normal,
    0.05,
    {
      x: targetKoi.x + 0.02,
      y: targetKoi.y + 0.02,
      active: true,
      pulseX: targetKoi.x + 0.02,
      pulseY: targetKoi.y + 0.02,
      pulseStrength: 1,
    },
    false,
  );
  assert.ok(targetKoi.alertness > 0.1, 'nearby cursor pulse should raise alertness');

  const startPhase = reduced[0].swimPhase;
  stepKoiStates(
    reduced,
    0.05,
    { x: 0.5, y: 0.5, active: false, pulseX: 0.5, pulseY: 0.5, pulseStrength: 0 },
    true,
  );
  const reducedPhaseDelta = reduced[0].swimPhase - startPhase;
  assert.ok(reducedPhaseDelta < 0.1, 'reduced motion should slow tail undulation');
});

test('computeObstacleRepulsion pushes away from corner boulders', () => {
  const topLeftCorner = computeObstacleRepulsion(0.14, 0.82);
  assert.ok(topLeftCorner.fx > 0 && topLeftCorner.fy < 0);

  const openCenter = computeObstacleRepulsion(0.5, 0.5);
  assert.equal(openCenter.fx, 0);
  assert.equal(openCenter.fy, 0);
});

test('RippleManager throttles wakes, preserves clicks, and expires aged ripples', () => {
  const manager = new RippleManager();
  assert.equal(manager.emitWake(0.5, 0.5, 1.0), true);
  assert.equal(manager.emitWake(0.502, 0.502, 1.02), false, 'tiny immediate move throttled');
  assert.equal(manager.emitWake(0.56, 0.56, 1.2), true, 'distant move emits wake');

  manager.emitClick(0.4, 0.4, 1.3, 1.0);
  const buffer = new Float32Array(MAX_RIPPLES * 4);
  const activeAt15 = manager.writeUniformBuffer(buffer, 1.5);
  assert.equal(activeAt15, 3);

  const activeExpired = manager.writeUniformBuffer(buffer, 1.5 + RIPPLE_MAX_AGE_SECONDS + 0.1);
  assert.equal(activeExpired, 0);
});

test('stepPetals drifts floating lotus petals gently', () => {
  const petals = createInitialPetals();
  const startX = petals[0].x;
  for (let i = 0; i < 60; i++) {
    stepPetals(
      petals,
      0.016,
      i * 0.016,
      { x: 0.5, y: 0.5, active: false, pulseX: 0.5, pulseY: 0.5, pulseStrength: 0 },
      false,
    );
  }
  assert.notEqual(petals[0].x, startX);
});
