import type { NavSectionKey } from '../components/EditorialHeader';
import type { AtmosphereKind } from './chapterMotion';

export interface ChapterMeta {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly theme: 'dark' | 'light';
  readonly atmosphere: AtmosphereKind;
  readonly navKey: NavSectionKey | null;
}

export const CHAPTERS: readonly ChapterMeta[] = [
  {
    id: 'chapter-opening',
    number: '01',
    title: 'Opening',
    shortTitle: 'Opening',
    theme: 'dark',
    atmosphere: 'pond-surface',
    navKey: null,
  },
  {
    id: 'chapter-problem',
    number: '02',
    title: 'The Problem',
    shortTitle: 'The Problem',
    theme: 'dark',
    atmosphere: 'underwater-currents',
    navKey: 'problem',
  },
  {
    id: 'chapter-how-it-works',
    number: '03',
    title: 'How Kopi Works',
    shortTitle: 'How It Works',
    theme: 'dark',
    atmosphere: 'underwater-flow',
    navKey: 'process',
  },
  {
    id: 'chapter-ecosystem',
    number: '04',
    title: 'The Kopi Ecosystem',
    shortTitle: 'Ecosystem',
    theme: 'dark',
    atmosphere: 'underwater-ecosystem',
    navKey: 'ecosystem',
  },
  {
    id: 'chapter-demand-pools',
    number: '05',
    title: 'Demand Pools',
    shortTitle: 'Demand Pools',
    theme: 'dark',
    atmosphere: 'emerald-ripples',
    navKey: 'demand',
  },
  {
    id: 'chapter-business-model',
    number: '06',
    title: 'How Kopi Makes Money',
    shortTitle: 'Business Model',
    theme: 'dark',
    atmosphere: 'underwater-sprints',
    navKey: null,
  },
  {
    id: 'chapter-future',
    number: '07',
    title: 'The Road Ahead',
    shortTitle: 'The Road Ahead',
    theme: 'dark',
    atmosphere: 'emerald-to-sunrise',
    navKey: 'future',
  },
] as const;

export function resolveActiveChapterIndex(
  scrollY: number,
  viewportHeight: number,
  sectionTops: readonly number[],
): number {
  if (sectionTops.length === 0) return 0;
  const triggerLine = scrollY + viewportHeight * 0.38;
  let active = 0;
  for (let i = 0; i < sectionTops.length; i++) {
    if (triggerLine >= sectionTops[i]) {
      active = i;
    }
  }
  return active;
}

/* ============================================================================
 * SECTION 02 — THE PROBLEM
 * ========================================================================== */

export interface ProblemSideData {
  readonly id: 'entrepreneurs' | 'businesses';
  readonly role: string;
  readonly statementKind: string;
  readonly promptLead: string;
  readonly lines: readonly string[];
}

export const PROBLEM_SIDES: readonly ProblemSideData[] = [
  {
    id: 'entrepreneurs',
    role: 'The Entrepreneur',
    statementKind: 'Illustrative questions',
    promptLead: 'Wants to build something meaningful, yet faces silence:',
    lines: [
      'What should I build?',
      'Who needs it?',
      'Will they pay?',
    ],
  },
  {
    id: 'businesses',
    role: 'The Business Owner',
    statementKind: 'Illustrative concerns',
    promptLead: 'Runs operations daily, yet lacks a bridge to builders:',
    lines: [
      'This process wastes my time.',
      "Existing solutions don't work for me.",
      'I need a better alternative.',
    ],
  },
] as const;

export interface ApproachComparisonItem {
  readonly id: 'traditional' | 'kopi';
  readonly label: string;
  readonly steps: readonly string[];
}

export const APPROACH_COMPARISON: readonly ApproachComparisonItem[] = [
  {
    id: 'traditional',
    label: 'Traditional',
    steps: ['Idea', 'Build', 'Find customers'],
  },
  {
    id: 'kopi',
    label: 'With Kopi',
    steps: ['Problem', 'Research', 'Find customers', 'Validate', 'Build, pivot or stop'],
  },
] as const;

export const WORKFLOW_OUTCOME_NOTE =
  'Kopi does not recommend building every investigated opportunity.';

/* ============================================================================
 * SECTION 03 — HOW KOPI WORKS (6 INTERACTIVE NODES)
 * ========================================================================== */

export type DiscoveryStageId =
  | 'discover'
  | 'investigate'
  | 'evaluate'
  | 'connect'
  | 'validate'
  | 'decide';

export interface DiscoveryStage {
  readonly id: DiscoveryStageId;
  readonly step: string;
  readonly label: string;
  readonly cx: number;
  readonly cy: number;
  readonly explanation: string;
  readonly wholesaleMoment: string;
}

export const CONTINUING_PROBLEM_EXAMPLE =
  'A wholesale distributor struggles to keep inventory records accurate.';

export const CONTINUING_PROBLEM_NOTE =
  'Illustrative example only — not independently validated customer research.';

export const DISCOVERY_STAGES: readonly DiscoveryStage[] = [
  {
    id: 'discover',
    step: '01',
    label: 'Discover',
    cx: 100,
    cy: 196,
    explanation: 'Identify the inventory problem.',
    wholesaleMoment: 'Stock discrepancies surface across separate warehouse logs and billing slips.',
  },
  {
    id: 'investigate',
    step: '02',
    label: 'Investigate',
    cx: 260,
    cy: 112,
    explanation: 'Determine who experiences it and why.',
    wholesaleMoment: 'Isolated notes connect into a recurring pattern across regional wholesalers.',
  },
  {
    id: 'evaluate',
    step: '03',
    label: 'Evaluate',
    cx: 420,
    cy: 214,
    explanation: 'Examine existing solutions and commercial potential.',
    wholesaleMoment: 'An organised dossier weighs manual workarounds and reasons a solution might fail.',
  },
  {
    id: 'connect',
    step: '04',
    label: 'Connect',
    cx: 580,
    cy: 112,
    explanation: 'Meet consenting businesses experiencing the problem.',
    wholesaleMoment: 'Independent wholesale distributors opt in to discuss their stock mismatch pain.',
  },
  {
    id: 'validate',
    step: '05',
    label: 'Validate',
    cx: 740,
    cy: 214,
    explanation: 'Test a potential solution and pricing.',
    wholesaleMoment: 'A founder tests a concrete reconciliation offer and price directly with a buyer.',
  },
  {
    id: 'decide',
    step: '06',
    label: 'Decide',
    cx: 900,
    cy: 136,
    explanation: 'Build, pivot or stop.',
    wholesaleMoment: 'Clear commercial evidence decides whether to build, reshape the offer, or walk away.',
  },
] as const;

export interface SignalNodeSeed {
  readonly id: number;
  readonly startX: number;
  readonly startY: number;
  readonly clusterIndex: 0 | 1 | 2 | 3 | 4 | 5;
  readonly orbitAngle: number;
  readonly orbitRadius: number;
  readonly size: number;
}

export function createDiscoverySignals(): readonly SignalNodeSeed[] {
  const signals: SignalNodeSeed[] = [];
  for (let i = 0; i < 36; i++) {
    const seedA = Math.sin(i * 12.9898 + 1.3) * 43758.5453;
    const randA = seedA - Math.floor(seedA);
    const seedB = Math.sin(i * 78.233 + 4.7) * 29384.1234;
    const randB = seedB - Math.floor(seedB);
    const seedC = Math.sin(i * 45.164 + 2.9) * 19283.741;
    const randC = seedC - Math.floor(seedC);

    const clusterIndex = (i % 6) as 0 | 1 | 2 | 3 | 4 | 5;
    signals.push({
      id: i,
      startX: 60 + randA * 880,
      startY: 50 + randB * 210,
      clusterIndex,
      orbitAngle: (i / 6) * Math.PI * 2 + randC * 0.45,
      orbitRadius: 16 + (i % 3) * 8,
      size: 1.9 + (i % 3) * 0.7,
    });
  }
  return signals;
}

export function interpolateSignalPosition(
  signal: SignalNodeSeed,
  progress: number,
): { x: number; y: number } {
  const clamped = Math.min(1, Math.max(0, progress));
  const t = clamped * clamped * (3 - 2 * clamped);
  const cluster = DISCOVERY_STAGES[signal.clusterIndex];
  const targetX = cluster.cx + Math.cos(signal.orbitAngle) * signal.orbitRadius;
  const targetY = cluster.cy + Math.sin(signal.orbitAngle) * signal.orbitRadius * 0.8;
  const arcOffset = Math.sin(t * Math.PI) * (signal.clusterIndex % 2 === 0 ? -12 : 14);
  return {
    x: signal.startX + (targetX - signal.startX) * t,
    y: signal.startY + (targetY - signal.startY) * t + arcOffset,
  };
}

/* ============================================================================
 * SECTION 04 — THE KOPI ECOSYSTEM (EDITORIAL PRODUCT SHOWCASE)
 * ========================================================================== */

export type ModuleMaturity =
  | 'Existing prototype'
  | 'Proposed flagship feature'
  | 'Proposed module'
  | 'Future capability';

export const ECOSYSTEM_DIFFERENTIATION =
  'AI can help research a market. Kopi aims to connect founders with consenting potential customers and test real commercial demand.';

export interface EcosystemModule {
  readonly id: 'kopi-radar' | 'kopi-intelligence' | 'kopi-demand-pools' | 'kopi-labs' | 'kopi-launch';
  readonly number: string;
  readonly name: string;
  readonly tagline: string;
  readonly previewTitle: string;
  readonly previewSummary: string;
  readonly previewHighlights: readonly string[];
  readonly status: ModuleMaturity;
  readonly isFocalDefault?: boolean;
}

export const ECOSYSTEM_MODULES: readonly EcosystemModule[] = [
  {
    id: 'kopi-radar',
    number: '01',
    name: 'Radar',
    tagline: 'Find problems worth investigating.',
    previewTitle: 'An opportunity discovery prototype',
    previewSummary:
      'Aims to bring recurring operational problems to the surface so founders begin with observed industry friction instead of guesswork.',
    previewHighlights: [
      'Filter recurring themes by sector and business workflow',
      'Spot repeated patterns across permitted submissions and discussions',
      'Save promising problems for deeper investigation',
    ],
    status: 'Existing prototype',
  },
  {
    id: 'kopi-intelligence',
    number: '02',
    name: 'Intelligence',
    tagline: 'Understand evidence and commercial potential.',
    previewTitle: 'A researched problem dossier',
    previewSummary:
      'Organises who faces the problem, how they currently patch around it, and where a proposed product could still struggle.',
    previewHighlights: [
      'Traceable context on affected buyers and daily workarounds',
      'Structured review of existing alternatives and switching inertia',
      'Explicit counterevidence and research limitations alongside opportunity',
    ],
    status: 'Existing prototype',
  },
  {
    id: 'kopi-demand-pools',
    number: '03',
    name: 'Demand Pools',
    tagline: 'Connect with potential customers.',
    previewTitle: 'Businesses connected through a shared problem',
    previewSummary:
      'Designed to group verified, consenting independent businesses facing the same bottleneck so founders can learn directly from potential buyers.',
    previewHighlights: [
      'Consent-based participation with full business withdrawal control',
      'Shared operational constraints documented prior to any call',
      'Structured introductions for discovery interviews and testing',
    ],
    status: 'Proposed flagship feature',
    isFocalDefault: true,
  },
  {
    id: 'kopi-labs',
    number: '04',
    name: 'Labs',
    tagline: 'Test solutions in the real world.',
    previewTitle: 'A commercial validation experiment',
    previewSummary:
      'Proposed workspace for founders to test a concrete offer, prototype workflow, and pricing anchor with consenting businesses before building.',
    previewHighlights: [
      'Testable hypotheses linking workflow fit to willingness to pay',
      'Captured buyer objections and prototype feedback in context',
      'Honest decision record to build, pivot, or stop',
    ],
    status: 'Proposed module',
  },
  {
    id: 'kopi-launch',
    number: '05',
    name: 'Launch',
    tagline: 'Progress towards early commercial relationships.',
    previewTitle: 'Progression from an agreed pilot towards adoption',
    previewSummary:
      'Future capability to guide validated opportunities from a scoped pilot agreement into customer onboarding and repeat adoption.',
    previewHighlights: [
      'Written pilot milestones agreed between founder and buyer',
      'Smooth operational onboarding and early usage feedback',
      'Tracks actual customer payments and repeat commercial renewal',
    ],
    status: 'Future capability',
  },
] as const;

/* ============================================================================
 * SECTION 05 — DEMAND POOLS (3-STAGE HUMAN STORY + 7-STEP HORIZONTAL PROGRESSION)
 * ========================================================================== */

export interface IllustrativeBusiness {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly quote: string;
}

export const ILLUSTRATIVE_BUSINESSES: readonly IllustrativeBusiness[] = [
  {
    id: 'biz-storefront',
    name: 'Wholesale Storefront',
    role: 'Regional Distributor',
    quote: "Our inventory records don't match.",
  },
  {
    id: 'biz-godown',
    name: 'District Warehouse',
    role: 'Bulk Stockist',
    quote: 'Manual stock checks take too long.',
  },
  {
    id: 'biz-supply',
    name: 'Trade Supply House',
    role: 'Merchant Wholesaler',
    quote: "Our current system isn't working.",
  },
] as const;

export interface DemandPoolStage {
  readonly id: 'shared-problem' | 'pool-forms' | 'founder-connects';
  readonly stageNumber: string;
  readonly title: string;
  readonly summary: string;
}

export const DEMAND_POOL_EXAMPLE =
  'A wholesale distributor struggles to keep inventory records accurate.';

export const DEMAND_POOL_MESSAGE =
  'Interest is not the same as willingness to pay.';

export const DEMAND_POOL_BUSINESS_CONTROL =
  'Businesses can discover better solutions, communicate their requirements and participate in testing on their own terms.';

export const DEMAND_POOL_CONSENT_NOTE =
  'Business verification and consent are required before introductions.';

export const DEMAND_POOL_FLOW_STEPS: readonly DemandPoolStage[] = [
  {
    id: 'shared-problem',
    stageNumber: 'Stage 1',
    title: 'A shared problem (hypothetical)',
    summary:
      'Independent wholesale businesses quietly struggle with mismatched stock records and slow manual checks on their own.',
  },
  {
    id: 'pool-forms',
    stageNumber: 'Stage 2',
    title: 'A Demand Pool forms',
    summary:
      'Business verification and consent are required before introductions—turning shared operational concerns into a consented Demand Pool.',
  },
  {
    id: 'founder-connects',
    stageNumber: 'Stage 3',
    title: 'A founder connects',
    summary:
      'An entrepreneur joins only after business verification and consent to run customer interviews, test prototypes, and explore pricing.',
  },
] as const;

export interface ValidationStairStep {
  readonly level: number;
  readonly shortLabel: string;
  readonly title: string;
  readonly explanation: string;
}

export const EVIDENCE_LADDER_RUNGS: readonly ValidationStairStep[] = [
  {
    level: 1,
    shortLabel: 'Problem identified',
    title: 'Problem identified',
    explanation: 'A recurring operational difficulty is observed and documented.',
  },
  {
    level: 2,
    shortLabel: 'Confirmed',
    title: 'Confirmed',
    explanation: 'Multiple independent businesses confirm the friction exists in practice.',
  },
  {
    level: 3,
    shortLabel: 'Pool formed',
    title: 'Pool formed',
    explanation: 'Businesses consent to join a Demand Pool to explore solutions—without promising to buy.',
  },
  {
    level: 4,
    shortLabel: 'Offer tested',
    title: 'Offer tested',
    explanation: 'A clear scope and pricing anchor are tested directly with participating buyers.',
  },
  {
    level: 5,
    shortLabel: 'Pilot agreed',
    title: 'Pilot agreed',
    explanation: 'A business commits operational time and written terms to trial the solution.',
  },
  {
    level: 6,
    shortLabel: 'Payment received',
    title: 'Payment received',
    explanation: 'A buyer pays actual money for the value delivered.',
  },
  {
    level: 7,
    shortLabel: 'Repeat adoption',
    title: 'Repeat adoption',
    explanation: 'Customers continue paying and renewing over time because the problem stays solved.',
  },
] as const;

/* ============================================================================
 * SECTION 06 — HOW KOPI MAKES MONEY
 * ========================================================================== */

export interface SprintFigure {
  readonly id: string;
  readonly value: string;
  readonly numericTarget: number | null;
  readonly label: string;
}

export const SPRINT_AUDIENCE_LINE =
  'Our initial paying customers: Indian B2B founders who want to validate a business opportunity before building.';

export const SPRINT_METRICS: readonly SprintFigure[] = [
  {
    id: 'conversations',
    value: '5',
    numericTarget: 5,
    label: 'Qualified customer conversations',
  },
  {
    id: 'hypotheses',
    value: '3–5',
    numericTarget: null,
    label: 'Testable business hypotheses',
  },
  {
    id: 'delivery',
    value: '2–4 weeks',
    numericTarget: null,
    label: 'Proposed delivery period',
  },
  {
    id: 'pricing',
    value: '₹25,000',
    numericTarget: 25000,
    label: 'Illustrative starting price',
  },
] as const;

export const SPRINT_CAPTION =
  'Proposed targets and illustrative starting price — unvalidated.';

export const SPRINT_BOUNDARY_NOTE =
  'The Sprint delivers research, customer conversations, commercial experiments and an evidence-based recommendation — it does not guarantee customers or commercial success.';

export interface SprintDeliverableStep {
  readonly label: string;
  readonly note: string;
}

export const SPRINT_WORKFLOW_STEPS: readonly SprintDeliverableStep[] = [
  {
    label: 'Research',
    note: 'Investigate the problem, current workarounds, and reasons it could fail.',
  },
  {
    label: 'Customer conversations',
    note: 'Target of five structured conversations with verified, consenting businesses.',
  },
  {
    label: 'Commercial experiments',
    note: 'Test a clear offer, pricing anchor, and pilot willingness.',
  },
  {
    label: 'Recommendation',
    note: 'An evidence-based call to build, pivot, or stop before full development.',
  },
] as const;

export interface BusinessModelStage {
  readonly horizon: string;
  readonly summary: string;
}

export const BUSINESS_MODEL_STAGES: readonly BusinessModelStage[] = [
  {
    horizon: 'Now',
    summary: 'Paid Validation Sprints.',
  },
  {
    horizon: 'Next',
    summary: 'Premium and institutional research services.',
  },
  {
    horizon: 'Later',
    summary: 'Intelligence subscriptions and pilot coordination.',
  },
] as const;

/* ============================================================================
 * SECTION 07 — THE ROAD AHEAD
 * ========================================================================== */

export interface RoadmapMilestone {
  readonly id: string;
  readonly step: string;
  readonly title: string;
  readonly purpose: string;
}

export const ROADMAP_MILESTONES: readonly RoadmapMilestone[] = [
  {
    id: 'interviews',
    step: '01',
    title: 'Interview 20 businesses and 15 founders.',
    purpose: 'Confirm genuine demand on both sides before scaling anything.',
  },
  {
    id: 'first-customer',
    step: '02',
    title: 'Secure the first paying customer.',
    purpose: 'Prove a founder values validated customer access enough to pay for it.',
  },
  {
    id: 'three-sprints',
    step: '03',
    title: 'Complete three paid Validation Sprints.',
    purpose: 'Measure real delivery effort, research quality, and founder decisions.',
  },
  {
    id: 'ten-sprints',
    step: '04',
    title: 'Reach ten paid Sprints and demonstrate sustainable economics.',
    purpose: 'Verify repeatable demand and healthy margins before automating software.',
  },
  {
    id: 'expand',
    step: '05',
    title: 'Expand into new industries, cities and institutional partnerships.',
    purpose: 'Grow the network only after the core model works reliably.',
  },
] as const;

export const MARKET_STRATEGY_STATEMENT =
  'India-first. One business segment. One accessible city cluster.';

export const EXPANSION_RULE_STATEMENT =
  'Expansion occurs only after demonstrating genuine customer participation, willingness to pay and sustainable delivery economics.';

export const CLOSING_STATUS_STATEMENT =
  'Existing prototype. Commercial validation pending.';
