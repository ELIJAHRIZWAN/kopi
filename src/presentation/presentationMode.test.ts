import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from './chapters';
import {
  getPresentationAtmosphere,
  resolvePresentationKeyAction,
} from './presentationMode';

test('presentation keyboard navigation handles arrows, space, home, and end dynamically for all 7 sections', () => {
  const total = CHAPTERS.length;
  assert.equal(total, 7);

  assert.deepEqual(resolvePresentationKeyAction({ key: 'ArrowRight' }, 0, total), {
    type: 'navigate',
    index: 1,
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: ' ' }, 3, total), {
    type: 'navigate',
    index: 4,
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'ArrowRight' }, total - 1, total), {
    type: 'navigate',
    index: total - 1,
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'ArrowLeft' }, 0, total), {
    type: 'navigate',
    index: 0,
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'ArrowLeft' }, 5, total), {
    type: 'navigate',
    index: 4,
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'Home' }, 6, total), {
    type: 'navigate',
    index: 0,
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'End' }, 1, total), {
    type: 'navigate',
    index: total - 1,
  });
});

test('presentation keyboard controls handle fullscreen, exit, pause, mute, and reduced-motion shortcuts', () => {
  const total = CHAPTERS.length;
  assert.deepEqual(resolvePresentationKeyAction({ key: 'f' }, 0, total), {
    type: 'toggle-fullscreen',
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'F' }, 0, total), {
    type: 'toggle-fullscreen',
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'Escape' }, 3, total), {
    type: 'exit',
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'p' }, 0, total), {
    type: 'toggle-pause',
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'M' }, 0, total), {
    type: 'toggle-mute',
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'r' }, 0, total), {
    type: 'toggle-reduced-motion',
  });
  assert.deepEqual(resolvePresentationKeyAction({ key: 'R' }, 0, total), {
    type: 'toggle-reduced-motion',
  });
});

test('presentation keyboard shortcuts ignore modified keys and form inputs', () => {
  assert.equal(resolvePresentationKeyAction({ key: 'f', ctrlKey: true }, 0, CHAPTERS.length), null);
  assert.equal(
    resolvePresentationKeyAction({ key: ' ', targetTagName: 'INPUT' }, 0, CHAPTERS.length),
    null,
  );
});

test('getPresentationAtmosphere derives all 7 section atmospheres accurately', () => {
  const s0 = getPresentationAtmosphere(0, CHAPTERS);
  assert.equal(s0.pondVisible, true);
  assert.equal(s0.underwaterVisible, false);
  assert.equal(s0.atmosphereKind, 'pond-surface');

  const s1 = getPresentationAtmosphere(1, CHAPTERS);
  assert.equal(s1.pondVisible, false);
  assert.equal(s1.underwaterVisible, true);
  assert.equal(s1.atmosphereKind, 'underwater-currents');
  assert.equal(s1.signalTargetProgress, 0);

  const s2 = getPresentationAtmosphere(2, CHAPTERS);
  assert.equal(s2.underwaterVisible, true);
  assert.equal(s2.atmosphereKind, 'underwater-flow');
  assert.equal(s2.signalTargetProgress, 1);

  const s3 = getPresentationAtmosphere(3, CHAPTERS);
  assert.equal(s3.pondVisible, false);
  assert.equal(s3.underwaterVisible, true);
  assert.equal(s3.atmosphereKind, 'underwater-ecosystem');

  const s4 = getPresentationAtmosphere(4, CHAPTERS);
  assert.equal(s4.underwaterVisible, true);
  assert.equal(s4.atmosphereKind, 'emerald-ripples');

  const s5 = getPresentationAtmosphere(5, CHAPTERS);
  assert.equal(s5.underwaterVisible, true);
  assert.equal(s5.atmosphereKind, 'underwater-sprints');

  const s6 = getPresentationAtmosphere(6, CHAPTERS);
  assert.equal(s6.underwaterVisible, false);
  assert.equal(s6.atmosphereKind, 'emerald-to-sunrise');
});
