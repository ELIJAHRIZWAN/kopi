import test from 'node:test';
import assert from 'node:assert/strict';
import { getAtmosphereConfig } from './chapterMotion';
import {
  APPROACH_COMPARISON,
  BUSINESS_MODEL_STAGES,
  CHAPTERS,
  CLOSING_STATUS_STATEMENT,
  CONTINUING_PROBLEM_EXAMPLE,
  CONTINUING_PROBLEM_NOTE,
  DEMAND_POOL_BUSINESS_CONTROL,
  DEMAND_POOL_CONSENT_NOTE,
  DEMAND_POOL_EXAMPLE,
  DEMAND_POOL_FLOW_STEPS,
  DEMAND_POOL_MESSAGE,
  DISCOVERY_STAGES,
  ECOSYSTEM_DIFFERENTIATION,
  ECOSYSTEM_MODULES,
  EVIDENCE_LADDER_RUNGS,
  EXPANSION_RULE_STATEMENT,
  ILLUSTRATIVE_BUSINESSES,
  MARKET_STRATEGY_STATEMENT,
  PROBLEM_SIDES,
  ROADMAP_MILESTONES,
  SPRINT_AUDIENCE_LINE,
  SPRINT_BOUNDARY_NOTE,
  SPRINT_CAPTION,
  SPRINT_METRICS,
  SPRINT_WORKFLOW_STEPS,
  WORKFLOW_OUTCOME_NOTE,
  createDiscoverySignals,
  interpolateSignalPosition,
  resolveActiveChapterIndex,
} from './chapters';

test('presentation defines exactly 7 sections with unique ids and clean two-digit numbering', () => {
  assert.equal(CHAPTERS.length, 7);
  const ids = new Set(CHAPTERS.map((c) => c.id));
  assert.equal(ids.size, 7);
  assert.deepEqual(
    CHAPTERS.map((c) => c.id),
    [
      'chapter-opening',
      'chapter-problem',
      'chapter-how-it-works',
      'chapter-ecosystem',
      'chapter-demand-pools',
      'chapter-business-model',
      'chapter-future',
    ],
  );
  assert.equal(CHAPTERS[0].number, '01');
  assert.equal(CHAPTERS[6].number, '07');

  for (const ch of CHAPTERS) {
    const motion = getAtmosphereConfig(ch.atmosphere);
    assert.equal(ch.theme, 'dark', `Expected dark theme on ${ch.id}`);
    assert.equal(motion.theme, ch.theme, `Theme mismatch on ${ch.id}`);
    assert.ok(motion.bgColor.startsWith('#'));
  }
});

test('resolveActiveChapterIndex accurately tracks scroll down and scroll up across 7 sections', () => {
  const tops = Array.from({ length: CHAPTERS.length }, (_, i) => i * 1000);
  assert.equal(resolveActiveChapterIndex(0, 900, tops), 0);
  assert.equal(resolveActiveChapterIndex(700, 900, tops), 1);
  assert.equal(resolveActiveChapterIndex(3700, 900, tops), 4);
  assert.equal(resolveActiveChapterIndex(5700, 900, tops), 6);
  assert.equal(resolveActiveChapterIndex(1700, 900, tops), 2);
});

test('section 02 problem sides and comparison match concise editorial copy', () => {
  assert.equal(PROBLEM_SIDES.length, 2);
  assert.equal(PROBLEM_SIDES[0].statementKind, 'Illustrative questions');
  assert.equal(PROBLEM_SIDES[1].statementKind, 'Illustrative concerns');
  assert.equal(PROBLEM_SIDES[0].lines.length, 3);
  assert.equal(PROBLEM_SIDES[1].lines.length, 3);
  assert.deepEqual(APPROACH_COMPARISON[0].steps, ['Idea', 'Build', 'Find customers']);
  assert.deepEqual(APPROACH_COMPARISON[1].steps, [
    'Problem',
    'Research',
    'Find customers',
    'Validate',
    'Build, pivot or stop',
  ]);
  assert.match(WORKFLOW_OUTCOME_NOTE, /does not recommend building every/i);
  assert.match(CONTINUING_PROBLEM_NOTE, /Illustrative example/i);
});

test('section 03 continuing wholesale distributor problem journey spans 6 stages smoothly', () => {
  assert.match(CONTINUING_PROBLEM_EXAMPLE, /wholesale distributor/i);
  assert.equal(DISCOVERY_STAGES.length, 6);
  assert.deepEqual(
    DISCOVERY_STAGES.map((s) => s.label),
    ['Discover', 'Investigate', 'Evaluate', 'Connect', 'Validate', 'Decide'],
  );

  const signals = createDiscoverySignals();
  assert.equal(signals.length, 36);

  const sample = signals[0];
  const atStart = interpolateSignalPosition(sample, 0);
  assert.equal(atStart.x, sample.startX);
  assert.equal(atStart.y, sample.startY);

  const atEnd = interpolateSignalPosition(sample, 1);
  const targetCluster = DISCOVERY_STAGES[sample.clusterIndex];
  const distToCluster = Math.hypot(atEnd.x - targetCluster.cx, atEnd.y - targetCluster.cy);
  assert.ok(distToCluster <= sample.orbitRadius + 1);
});

test('section 04 ecosystem showcase lists 01-05 capabilities with Demand Pools as default focal point', () => {
  assert.equal(ECOSYSTEM_MODULES.length, 5);
  assert.deepEqual(
    ECOSYSTEM_MODULES.map((m) => m.name),
    ['Radar', 'Intelligence', 'Demand Pools', 'Labs', 'Launch'],
  );
  const focal = ECOSYSTEM_MODULES.find((m) => m.isFocalDefault);
  assert.equal(focal?.id, 'kopi-demand-pools');
  assert.equal(ECOSYSTEM_MODULES.filter((m) => m.status === 'Existing prototype').length, 2);
  assert.equal(
    ECOSYSTEM_MODULES.filter((m) => m.status === 'Proposed flagship feature').length,
    1,
  );
  assert.equal(ECOSYSTEM_MODULES.filter((m) => m.status === 'Proposed module').length, 1);
  assert.equal(ECOSYSTEM_MODULES.filter((m) => m.status === 'Future capability').length, 1);
  assert.match(ECOSYSTEM_DIFFERENTIATION, /consenting potential customers/i);
});

test('section 05 demand pools story, horizontal evidence ladder, sprint figures, and roadmap match structure', () => {
  assert.equal(ILLUSTRATIVE_BUSINESSES.length, 3);
  assert.equal(DEMAND_POOL_FLOW_STEPS.length, 3);
  assert.equal(EVIDENCE_LADDER_RUNGS.length, 7);
  assert.deepEqual(
    EVIDENCE_LADDER_RUNGS.map((r) => r.shortLabel),
    [
      'Problem identified',
      'Confirmed',
      'Pool formed',
      'Offer tested',
      'Pilot agreed',
      'Payment received',
      'Repeat adoption',
    ],
  );
  assert.equal(DEMAND_POOL_EXAMPLE, CONTINUING_PROBLEM_EXAMPLE);
  assert.equal(DEMAND_POOL_MESSAGE, 'Interest is not the same as willingness to pay.');
  assert.match(DEMAND_POOL_BUSINESS_CONTROL, /participate in testing on their own terms/i);
  assert.match(DEMAND_POOL_CONSENT_NOTE, /verification and consent/i);

  assert.equal(SPRINT_METRICS.length, 4);
  assert.deepEqual(
    SPRINT_METRICS.map((m) => m.label),
    [
      'Qualified customer conversations',
      'Testable business hypotheses',
      'Proposed delivery period',
      'Illustrative starting price',
    ],
  );
  assert.match(SPRINT_AUDIENCE_LINE, /Indian B2B founders/i);
  assert.match(SPRINT_BOUNDARY_NOTE, /does not guarantee customers/i);
  assert.equal(SPRINT_WORKFLOW_STEPS.length, 4);
  assert.equal(BUSINESS_MODEL_STAGES.length, 3);
  assert.equal(
    SPRINT_CAPTION,
    'Proposed targets and illustrative starting price — unvalidated.',
  );

  assert.equal(ROADMAP_MILESTONES.length, 5);
  assert.equal(
    MARKET_STRATEGY_STATEMENT,
    'India-first. One business segment. One accessible city cluster.',
  );
  assert.match(EXPANSION_RULE_STATEMENT, /sustainable delivery economics/i);
  assert.equal(
    CLOSING_STATUS_STATEMENT,
    'Existing prototype. Commercial validation pending.',
  );
});
