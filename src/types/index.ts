/** A 2D point normalized to [0, 1] relative to frame dimensions. */
export interface Point {
  x: number;
  y: number;
}

/** Rating for an individual metric. */
export type MetricRating = 'good' | 'average' | 'below';

/** A single rated metric value. */
export interface RatedMetric {
  value: number;
  rating: MetricRating;
  /** Human-readable formatted value (e.g. "1.85", "4.2°"). */
  display: string;
}

/** Computed facial analysis metrics from a single frame (21 metrics). */
export interface Metrics {
  // — Proportions (5) —
  facialThirds: { upper: number; middle: number; lower: number; rating: MetricRating };
  fwhr: RatedMetric;
  midfaceRatio: RatedMetric;
  totalFacialIndex: RatedMetric;
  lowerThirdBreakdown: RatedMetric;

  // — Eyes (6) —
  canthalTiltLeft: RatedMetric;
  canthalTiltRight: RatedMetric;
  eyeAspectRatio: RatedMetric;
  eyeSpacingRatio: RatedMetric;
  scleralShow: RatedMetric;
  browEyeDistance: RatedMetric;
  eyebrowTilt: RatedMetric;

  // — Nose & Mouth (4) —
  mouthToNoseWidth: RatedMetric;
  lipRatio: RatedMetric;
  noseWidthRatio: RatedMetric;
  chinToPhiltrumRatio: RatedMetric;

  // — Jaw (3) —
  bigonialBizygomaticRatio: RatedMetric;
  jawTaperRatio: RatedMetric;
  jawFrontalAngle: RatedMetric;

  // — Symmetry & Overall (3) —
  facialSymmetry: RatedMetric;
  noseDeviation: RatedMetric;
  mouthCurvature: RatedMetric;
}

/** Tier classification for composite score (9 tiers, lowest to highest). */
export type ScoreTier =
  | 'Subhuman'
  | 'Sub 3'
  | 'Sub 5'
  | 'LTN'
  | 'MTN'
  | 'HTN'
  | 'Chadlike'
  | 'Chad'
  | 'True Adam';

/** Composite score aggregating all metric ratings. */
export interface CompositeScore {
  /** Numerical score from 0 to 10. */
  value: number;
  /** Formatted display string (e.g. "7.2 / 10"). */
  display: string;
  /** Tier classification. */
  tier: ScoreTier;
}

/** An analytical observation generated from metrics. */
export interface AnalysisObservation {
  id: string;
  message: string;
  rating: MetricRating;
  priority: number; // lower = higher priority
}

/** A saved snapshot with metrics and optional thumbnail. */
export interface Snapshot {
  id: string;
  timestamp: number;
  metrics: Metrics;
  /** Base64-encoded JPEG thumbnail, downscaled. */
  thumbnail?: string;
}

/** MediaPipe NormalizedLandmark compatible shape. */
export interface Landmark {
  x: number;
  y: number;
  z?: number;
}
