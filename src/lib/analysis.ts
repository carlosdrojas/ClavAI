import type { AnalysisObservation, CompositeScore, Metrics, MetricRating, RatedMetric } from '@/types';

interface MetricDef {
  id: string;
  label: string;
  idealRange: string;
  get: (m: Metrics) => RatedMetric;
  observation: (m: Metrics) => string | null;
  priority: number;
}

const METRIC_DEFS: MetricDef[] = [
  {
    id: 'fwhr',
    label: 'FWHR',
    idealRange: '1.8–2.0',
    get: (m) => m.fwhr,
    observation: (m) => {
      if (m.fwhr.rating === 'good') return 'Well-proportioned facial width-to-height ratio';
      return m.fwhr.value < 1.8
        ? 'Narrower facial width-to-height ratio relative to the ideal range'
        : 'Wider facial width-to-height ratio relative to the ideal range';
    },
    priority: 1,
  },
  {
    id: 'canthalTilt',
    label: 'Canthal Tilt',
    idealRange: '2–8°',
    get: (m) => m.canthalTiltLeft,
    observation: (m) => {
      const avg = (m.canthalTiltLeft.value + m.canthalTiltRight.value) / 2;
      if (avg >= 2 && avg <= 8) return 'Positive canthal tilt observed';
      if (avg < 2) return 'Neutral-to-negative canthal tilt observed';
      return 'Pronounced positive canthal tilt';
    },
    priority: 2,
  },
  {
    id: 'facialThirds',
    label: 'Facial Thirds',
    idealRange: '~33% each',
    get: (m) => ({ value: 0, display: `${m.facialThirds.upper}/${m.facialThirds.middle}/${m.facialThirds.lower}`, rating: m.facialThirds.rating }),
    observation: (m) => {
      if (m.facialThirds.rating === 'good') return 'Balanced facial thirds proportion';
      const { upper, middle, lower } = m.facialThirds;
      const max = Math.max(upper, middle, lower);
      if (max === lower) return 'Lower third is proportionally longer';
      if (max === upper) return 'Upper third is proportionally longer';
      return 'Middle third is proportionally longer';
    },
    priority: 3,
  },
  {
    id: 'symmetry',
    label: 'Symmetry',
    idealRange: 'Low deviation',
    get: (m) => m.facialSymmetry,
    observation: (m) => {
      if (m.facialSymmetry.rating === 'good') return 'High facial symmetry detected';
      if (m.facialSymmetry.rating === 'average') return 'Moderate facial asymmetry detected';
      return 'Notable facial asymmetry detected';
    },
    priority: 4,
  },
  {
    id: 'jawRatio',
    label: 'Jaw Definition',
    idealRange: '0.75–0.85',
    get: (m) => m.bigonialBizygomaticRatio,
    observation: (m) => {
      if (m.bigonialBizygomaticRatio.rating === 'good') return 'Well-defined jaw-to-cheekbone proportions';
      return m.bigonialBizygomaticRatio.value < 0.75
        ? 'Narrow jaw relative to cheekbones (V-shaped)'
        : 'Wide jaw relative to cheekbones (square)';
    },
    priority: 5,
  },
  {
    id: 'eyeSpacing',
    label: 'Eye Spacing',
    idealRange: '~1.0',
    get: (m) => m.eyeSpacingRatio,
    observation: (m) => {
      if (m.eyeSpacingRatio.rating === 'good') return null;
      return m.eyeSpacingRatio.value < 0.9
        ? 'Closer-set eyes relative to eye width'
        : 'Wider-set eyes relative to eye width';
    },
    priority: 6,
  },
  {
    id: 'noseDeviation',
    label: 'Nose Alignment',
    idealRange: 'Centered',
    get: (m) => m.noseDeviation,
    observation: (m) => {
      if (m.noseDeviation.rating !== 'good') return 'Slight nasal bridge deviation from midline';
      return null;
    },
    priority: 7,
  },
];

/** Generate top analytical observations from metrics. Returns sorted by priority. */
export function generateObservations(metrics: Metrics): AnalysisObservation[] {
  const observations: AnalysisObservation[] = [];

  for (const def of METRIC_DEFS) {
    const msg = def.observation(metrics);
    if (!msg) continue;
    const metric = def.get(metrics);
    observations.push({
      id: def.id,
      message: msg,
      rating: metric.rating,
      priority: def.priority,
    });
  }

  return observations.sort((a, b) => a.priority - b.priority);
}

/** Get the top N observations. */
export function getTopObservations(metrics: Metrics, n: number = 3): AnalysisObservation[] {
  return generateObservations(metrics).slice(0, n);
}

// ─── Composite Score ──────────────────────────────────────────────────────────

const RATING_POINTS: Record<MetricRating, number> = { good: 3, average: 2, below: 1 };

const TIER_THRESHOLDS: { min: number; tier: CompositeScore['tier'] }[] = [
  { min: 9.5, tier: 'True Adam' },
  { min: 8.5, tier: 'Chad' },
  { min: 7.5, tier: 'Chadlike' },
  { min: 6.5, tier: 'HTN' },
  { min: 5.0, tier: 'MTN' },
  { min: 3.5, tier: 'LTN' },
  { min: 2.5, tier: 'Sub 5' },
  { min: 1.5, tier: 'Sub 3' },
  { min: 0, tier: 'Subhuman' },
];

/** Collect all metric ratings from a Metrics object. */
function collectRatings(m: Metrics): MetricRating[] {
  return [
    m.facialThirds.rating,
    m.fwhr.rating,
    m.midfaceRatio.rating,
    m.totalFacialIndex.rating,
    m.lowerThirdBreakdown.rating,
    m.canthalTiltLeft.rating,
    m.canthalTiltRight.rating,
    m.eyeAspectRatio.rating,
    m.eyeSpacingRatio.rating,
    m.scleralShow.rating,
    m.browEyeDistance.rating,
    m.eyebrowTilt.rating,
    m.mouthToNoseWidth.rating,
    m.lipRatio.rating,
    m.noseWidthRatio.rating,
    m.chinToPhiltrumRatio.rating,
    m.bigonialBizygomaticRatio.rating,
    m.jawTaperRatio.rating,
    m.jawFrontalAngle.rating,
    m.facialSymmetry.rating,
    m.noseDeviation.rating,
    m.mouthCurvature.rating,
  ];
}

/**
 * Compute a composite score (0–10) from all 22 metric ratings.
 * Each rating maps to points (good=3, average=2, below=1).
 * The total is normalized to a 0–10 scale and classified into a tier.
 */
export function computeCompositeScore(metrics: Metrics): CompositeScore {
  const ratings = collectRatings(metrics);
  const total = ratings.reduce((sum, r) => sum + RATING_POINTS[r], 0);
  // Min possible = 22 (all below), max = 66 (all good)
  const normalized = ((total - ratings.length) / (ratings.length * 2)) * 10;
  const value = +Math.min(10, Math.max(0, normalized)).toFixed(1);
  const { tier } = TIER_THRESHOLDS.find((t) => value >= t.min)!;
  return { value, display: `${value} / 10`, tier };
}
