import type { Landmark, Metrics, MetricRating, RatedMetric } from '@/types';

// ─── MediaPipe FaceMesh Landmark Indices ────────────────────────────────────

// Eyes
const L_EYE_OUTER = 33;
const L_EYE_INNER = 133;
const L_EYE_TOP = 159;
const L_EYE_BOTTOM = 145;
const R_EYE_OUTER = 263;
const R_EYE_INNER = 362;
const R_EYE_TOP = 386;
const R_EYE_BOTTOM = 374;

// Iris (centers)
const L_IRIS_CENTER = 468;
const R_IRIS_CENTER = 473;

// Eyebrows
const L_BROW_INNER = 70;
const L_BROW_MID = 63;
const L_BROW_OUTER = 105;
const R_BROW_INNER = 300;
const R_BROW_MID = 293;
const R_BROW_OUTER = 334;

// Nose
const NOSE_TIP = 1;
const NOSE_BRIDGE = 6;
const NASION = 168;
const L_ALAR = 129;
const R_ALAR = 358;

// Mouth
const MOUTH_L = 61;
const MOUTH_R = 291;
const UPPER_LIP_TOP = 0;
const UPPER_LIP_BOTTOM = 13;
const LOWER_LIP_TOP = 14;
const LOWER_LIP_BOTTOM = 17;

// Jaw / Face contour
const L_GONION = 234;
const R_GONION = 454;
const CHIN = 152;
const FOREHEAD = 10;
const L_ZYGOMATIC = 93;
const R_ZYGOMATIC = 323;

// Philtrum top (subnasale approximation)
const SUBNASALE = 164;

// Mouth-level face width approximation
const L_MOUTH_LEVEL = 132;
const R_MOUTH_LEVEL = 361;

/** Mirrored landmark pairs for symmetry check. */
const SYMMETRY_PAIRS: [number, number][] = [
  [33, 263],
  [133, 362],
  [61, 291],
  [70, 300],
  [105, 334],
  [234, 454],
  [93, 323],
  [129, 358],
];

// ─── Helpers ────────────────────────────────────────────────────────────────

function dist(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function angleDeg(a: Landmark, b: Landmark): number {
  return Math.atan2(b.y - a.y, b.x - a.x) * (180 / Math.PI);
}

function rate(value: number, idealLow: number, idealHigh: number, tolerance: number): MetricRating {
  if (value >= idealLow && value <= idealHigh) return 'good';
  const distFromRange = value < idealLow ? idealLow - value : value - idealHigh;
  return distFromRange <= tolerance ? 'average' : 'below';
}

function rated(value: number, display: string, rating: MetricRating): RatedMetric {
  return { value, display, rating };
}

// ─── Individual Metric Functions ────────────────────────────────────────────

/** 1. Facial Thirds — upper / middle / lower ratios. Ideal ~33% each. */
export function computeFacialThirds(lm: Landmark[]) {
  const forehead = lm[FOREHEAD];
  const nasion = lm[NASION];
  const subnasale = lm[SUBNASALE];
  const chin = lm[CHIN];

  const totalH = Math.abs(chin.y - forehead.y);
  if (totalH < 0.001) {
    return { upper: 33, middle: 33, lower: 33, rating: 'average' as MetricRating };
  }

  const upper = Math.abs(nasion.y - forehead.y) / totalH * 100;
  const middle = Math.abs(subnasale.y - nasion.y) / totalH * 100;
  const lower = Math.abs(chin.y - subnasale.y) / totalH * 100;

  // Rate: each third ideally 28-38%
  const allGood = [upper, middle, lower].every((v) => v >= 28 && v <= 38);
  const allOk = [upper, middle, lower].every((v) => v >= 23 && v <= 43);
  const rating: MetricRating = allGood ? 'good' : allOk ? 'average' : 'below';

  return { upper: +upper.toFixed(1), middle: +middle.toFixed(1), lower: +lower.toFixed(1), rating };
}

/** 2. FWHR — bizygomatic width / upper face height. Ideal 1.8–2.0. */
export function computeFWHR(lm: Landmark[]): RatedMetric {
  const bizygW = dist(lm[L_ZYGOMATIC], lm[R_ZYGOMATIC]);
  const upperH = Math.abs(lm[L_EYE_TOP].y - lm[UPPER_LIP_TOP].y);
  if (upperH < 0.001) return rated(0, '—', 'average');
  const v = bizygW / upperH;
  return rated(v, v.toFixed(2), rate(v, 1.8, 2.0, 0.2));
}

/** 3. Midface Ratio — midface height / bizygomatic width. Ideal 0.95–1.05. */
export function computeMidfaceRatio(lm: Landmark[]): RatedMetric {
  const midfaceH = Math.abs(lm[SUBNASALE].y - lm[L_EYE_TOP].y);
  const bizygW = dist(lm[L_ZYGOMATIC], lm[R_ZYGOMATIC]);
  if (bizygW < 0.001) return rated(0, '—', 'average');
  const v = midfaceH / bizygW;
  return rated(v, v.toFixed(2), rate(v, 0.95, 1.05, 0.1));
}

/** 4. Total Facial Index — face height / bizygomatic width. Ideal ~1.3–1.4. */
export function computeTotalFacialIndex(lm: Landmark[]): RatedMetric {
  const faceH = Math.abs(lm[CHIN].y - lm[FOREHEAD].y);
  const bizygW = dist(lm[L_ZYGOMATIC], lm[R_ZYGOMATIC]);
  if (bizygW < 0.001) return rated(0, '—', 'average');
  const v = faceH / bizygW;
  return rated(v, v.toFixed(2), rate(v, 1.3, 1.4, 0.15));
}

/** 5. Lower Third Breakdown — lip area ratio vs chin. Ideal ~0.5 (1:2 lip:chin). */
export function computeLowerThirdBreakdown(lm: Landmark[]): RatedMetric {
  const lipBottom = lm[LOWER_LIP_BOTTOM].y;
  const subnasale = lm[SUBNASALE].y;
  const chin = lm[CHIN].y;
  const lipH = Math.abs(lipBottom - subnasale);
  const lowerH = Math.abs(chin - subnasale);
  if (lowerH < 0.001) return rated(0, '—', 'average');
  const v = lipH / lowerH; // ideal ~0.33 (lips = 1/3 of lower third)
  return rated(v, v.toFixed(2), rate(v, 0.28, 0.40, 0.08));
}

/** 6. Canthal Tilt — angle inner→outer canthus. Positive = upward tilt. */
export function computeCanthalTilt(lm: Landmark[], side: 'left' | 'right'): RatedMetric {
  const inner = side === 'left' ? lm[L_EYE_INNER] : lm[R_EYE_INNER];
  const outer = side === 'left' ? lm[L_EYE_OUTER] : lm[R_EYE_OUTER];
  // For the right eye, inner is medial and outer is lateral
  // Positive tilt = outer corner higher than inner (in image coords, lower y = higher)
  const dx = outer.x - inner.x;
  const dy = outer.y - inner.y;
  // Note: in image coords y increases downward, so negative dy = upward tilt
  // For left eye, outer is to the left (lower x), so we need to account for direction
  const angle = Math.atan2(-dy, Math.abs(dx)) * (180 / Math.PI);
  return rated(angle, `${angle.toFixed(1)}°`, rate(angle, 2, 8, 3));
}

/** 7. Eye Aspect Ratio — width / height. Ideal 3.0–3.5. */
export function computeEyeAspectRatio(lm: Landmark[]): RatedMetric {
  // Average both eyes
  const lW = dist(lm[L_EYE_OUTER], lm[L_EYE_INNER]);
  const lH = dist(lm[L_EYE_TOP], lm[L_EYE_BOTTOM]);
  const rW = dist(lm[R_EYE_OUTER], lm[R_EYE_INNER]);
  const rH = dist(lm[R_EYE_TOP], lm[R_EYE_BOTTOM]);
  const avgH = (lH + rH) / 2;
  if (avgH < 0.001) return rated(0, '—', 'average');
  const v = ((lW / lH) + (rW / rH)) / 2;
  return rated(v, v.toFixed(2), rate(v, 3.0, 3.5, 0.5));
}

/** 8. Eye Spacing Ratio — intercanthal distance / eye width. Ideal ~1.0. */
export function computeEyeSpacingRatio(lm: Landmark[]): RatedMetric {
  const intercanthal = dist(lm[L_EYE_INNER], lm[R_EYE_INNER]);
  const avgEyeW = (dist(lm[L_EYE_OUTER], lm[L_EYE_INNER]) + dist(lm[R_EYE_OUTER], lm[R_EYE_INNER])) / 2;
  if (avgEyeW < 0.001) return rated(0, '—', 'average');
  const v = intercanthal / avgEyeW;
  return rated(v, v.toFixed(2), rate(v, 0.9, 1.1, 0.15));
}

/** 9. Scleral Show — iris bottom vs lower eyelid position. Ideal ≤ 0 (no scleral show). */
export function computeScleralShow(lm: Landmark[]): RatedMetric {
  // Use iris center + approximate iris radius vs lower eyelid
  // Positive value = scleral show (gap between iris and lower lid)
  const lIris = lm[L_IRIS_CENTER];
  const rIris = lm[R_IRIS_CENTER];
  const lLower = lm[L_EYE_BOTTOM];
  const rLower = lm[R_EYE_BOTTOM];

  if (!lIris || !rIris) return rated(0, '—', 'average');

  // Approximate: compare iris center y to lower eyelid y
  // If iris center is well above lower lid = no scleral show
  const lEyeH = Math.abs(lm[L_EYE_TOP].y - lm[L_EYE_BOTTOM].y);
  const rEyeH = Math.abs(lm[R_EYE_TOP].y - lm[R_EYE_BOTTOM].y);

  // Normalized distance from iris bottom to lower lid (negative = no show)
  const lShow = (lLower.y - lIris.y) / (lEyeH || 0.001);
  const rShow = (rLower.y - rIris.y) / (rEyeH || 0.001);
  const v = (lShow + rShow) / 2;
  const label = v <= 0.1 ? 'None' : v <= 0.3 ? 'Mild' : 'Visible';
  return rated(v, label, v <= 0.1 ? 'good' : v <= 0.3 ? 'average' : 'below');
}

/** 10. Brow-Eye Distance — brow to upper eyelid / eye height. Lower = deep-set. */
export function computeBrowEyeDistance(lm: Landmark[]): RatedMetric {
  const lBrowMid = lm[L_BROW_MID];
  const rBrowMid = lm[R_BROW_MID];
  const lEyeTop = lm[L_EYE_TOP];
  const rEyeTop = lm[R_EYE_TOP];
  const lEyeH = Math.abs(lm[L_EYE_TOP].y - lm[L_EYE_BOTTOM].y);
  const rEyeH = Math.abs(lm[R_EYE_TOP].y - lm[R_EYE_BOTTOM].y);

  const lDist = Math.abs(lBrowMid.y - lEyeTop.y);
  const rDist = Math.abs(rBrowMid.y - rEyeTop.y);
  const avgEyeH = (lEyeH + rEyeH) / 2;
  if (avgEyeH < 0.001) return rated(0, '—', 'average');
  const v = ((lDist / lEyeH) + (rDist / rEyeH)) / 2;
  return rated(v, v.toFixed(2), rate(v, 0.8, 1.5, 0.3));
}

/** 11. Eyebrow Tilt — angle from medial to apex. Ideal 5–13°. */
export function computeEyebrowTilt(lm: Landmark[]): RatedMetric {
  // Left brow: inner (70) to outer peak (105)
  const lAngle = Math.abs(angleDeg(lm[L_BROW_INNER], lm[L_BROW_OUTER]));
  // Right brow: inner (300) to outer peak (334)
  const rAngle = Math.abs(angleDeg(lm[R_BROW_INNER], lm[R_BROW_OUTER]));
  const v = (lAngle + rAngle) / 2;
  return rated(v, `${v.toFixed(1)}°`, rate(v, 5, 13, 4));
}

/** 12. Mouth-to-Nose Width — mouth width / nose alar width. Ideal 1.4–1.6. */
export function computeMouthToNoseWidth(lm: Landmark[]): RatedMetric {
  const mouthW = dist(lm[MOUTH_L], lm[MOUTH_R]);
  const noseW = dist(lm[L_ALAR], lm[R_ALAR]);
  if (noseW < 0.001) return rated(0, '—', 'average');
  const v = mouthW / noseW;
  return rated(v, v.toFixed(2), rate(v, 1.4, 1.6, 0.2));
}

/** 13. Lip Ratio — lower lip height / upper lip height. Ideal 1.4–1.6. */
export function computeLipRatio(lm: Landmark[]): RatedMetric {
  const upperH = Math.abs(lm[UPPER_LIP_BOTTOM].y - lm[UPPER_LIP_TOP].y);
  const lowerH = Math.abs(lm[LOWER_LIP_BOTTOM].y - lm[LOWER_LIP_TOP].y);
  if (upperH < 0.001) return rated(0, '—', 'average');
  const v = lowerH / upperH;
  return rated(v, v.toFixed(2), rate(v, 1.4, 1.6, 0.4));
}

/** 14. Nose Width Ratio — alar width / bizygomatic width. Ideal ~0.25. */
export function computeNoseWidthRatio(lm: Landmark[]): RatedMetric {
  const noseW = dist(lm[L_ALAR], lm[R_ALAR]);
  const bizygW = dist(lm[L_ZYGOMATIC], lm[R_ZYGOMATIC]);
  if (bizygW < 0.001) return rated(0, '—', 'average');
  const v = noseW / bizygW;
  return rated(v, v.toFixed(2), rate(v, 0.22, 0.28, 0.05));
}

/** 15. Chin-to-Philtrum Ratio — chin height / philtrum length. Ideal 2.0–2.5. */
export function computeChinToPhiltrumRatio(lm: Landmark[]): RatedMetric {
  const philtrumH = Math.abs(lm[UPPER_LIP_TOP].y - lm[SUBNASALE].y);
  const chinH = Math.abs(lm[CHIN].y - lm[LOWER_LIP_BOTTOM].y);
  if (philtrumH < 0.001) return rated(0, '—', 'average');
  const v = chinH / philtrumH;
  return rated(v, v.toFixed(2), rate(v, 2.0, 2.5, 0.5));
}

/** 16. Bigonial-Bizygomatic Ratio — jaw width / cheekbone width. Ideal 0.75–0.85. */
export function computeBigonialBizygomaticRatio(lm: Landmark[]): RatedMetric {
  const jawW = dist(lm[L_GONION], lm[R_GONION]);
  const bizygW = dist(lm[L_ZYGOMATIC], lm[R_ZYGOMATIC]);
  if (bizygW < 0.001) return rated(0, '—', 'average');
  const v = jawW / bizygW;
  return rated(v, v.toFixed(2), rate(v, 0.75, 0.85, 0.08));
}

/** 17. Jaw Taper Ratio — face width at mouth level / bizygomatic. Lower = more V-shaped. */
export function computeJawTaperRatio(lm: Landmark[]): RatedMetric {
  const mouthLevelW = dist(lm[L_MOUTH_LEVEL], lm[R_MOUTH_LEVEL]);
  const bizygW = dist(lm[L_ZYGOMATIC], lm[R_ZYGOMATIC]);
  if (bizygW < 0.001) return rated(0, '—', 'average');
  const v = mouthLevelW / bizygW;
  return rated(v, v.toFixed(2), rate(v, 0.7, 0.85, 0.08));
}

/** 18. Jaw Frontal Angle — angle of jawline from chin to gonion. Sharper = more defined. */
export function computeJawFrontalAngle(lm: Landmark[]): RatedMetric {
  const chin = lm[CHIN];
  const lGonion = lm[L_GONION];
  const rGonion = lm[R_GONION];
  const lAngle = Math.abs(angleDeg(chin, lGonion));
  const rAngle = Math.abs(angleDeg(chin, rGonion));
  const v = (lAngle + rAngle) / 2;
  return rated(v, `${v.toFixed(1)}°`, rate(v, 60, 75, 10));
}

/** 19. Facial Symmetry — mirrored landmark pair deviation. Lower = more symmetric. */
export function computeFacialSymmetry(lm: Landmark[]): RatedMetric {
  const nose = lm[NOSE_TIP];
  const centerX = nose.x;

  let totalDev = 0;
  let count = 0;

  for (const [li, ri] of SYMMETRY_PAIRS) {
    const left = lm[li];
    const right = lm[ri];
    if (!left || !right) continue;

    const leftDist = Math.abs(left.x - centerX);
    const rightDist = Math.abs(right.x - centerX);
    totalDev += Math.abs(leftDist - rightDist);
    totalDev += Math.abs(left.y - right.y);
    count += 2;
  }

  const v = count > 0 ? totalDev / count : 0;
  const pct = v * 100;
  return rated(v, `${pct.toFixed(1)}%`, v < 0.008 ? 'good' : v < 0.02 ? 'average' : 'below');
}

/** 20. Nose Deviation — nasal bridge offset from facial midline. */
export function computeNoseDeviation(lm: Landmark[]): RatedMetric {
  // Midline = midpoint between zygomatic points
  const midX = (lm[L_ZYGOMATIC].x + lm[R_ZYGOMATIC].x) / 2;
  const noseX = lm[NOSE_BRIDGE].x;
  const bizygW = dist(lm[L_ZYGOMATIC], lm[R_ZYGOMATIC]);
  if (bizygW < 0.001) return rated(0, '—', 'average');
  const v = Math.abs(noseX - midX) / bizygW;
  const pct = v * 100;
  return rated(v, `${pct.toFixed(1)}%`, v < 0.02 ? 'good' : v < 0.05 ? 'average' : 'below');
}

/** 21. Mouth Curvature — commissure angle. Positive = upturned. Ideal ≥ 0°. */
export function computeMouthCurvature(lm: Landmark[]): RatedMetric {
  // Angle from mouth center (average of upper/lower lip midpoints) to corners
  const midY = (lm[UPPER_LIP_BOTTOM].y + lm[LOWER_LIP_TOP].y) / 2;
  const midX = (lm[MOUTH_L].x + lm[MOUTH_R].x) / 2;
  const lCorner = lm[MOUTH_L];
  const rCorner = lm[MOUTH_R];

  // Positive angle = corners higher than center (upturned)
  const lAngle = Math.atan2(midY - lCorner.y, Math.abs(lCorner.x - midX)) * (180 / Math.PI);
  const rAngle = Math.atan2(midY - rCorner.y, Math.abs(rCorner.x - midX)) * (180 / Math.PI);
  const v = (lAngle + rAngle) / 2;
  return rated(v, `${v.toFixed(1)}°`, v >= 0 ? 'good' : v >= -3 ? 'average' : 'below');
}

// ─── Aggregate ──────────────────────────────────────────────────────────────

/** Compute all 21 facial analysis metrics from landmarks. */
export function computeAllMetrics(lm: Landmark[]): Metrics {
  return {
    facialThirds: computeFacialThirds(lm),
    fwhr: computeFWHR(lm),
    midfaceRatio: computeMidfaceRatio(lm),
    totalFacialIndex: computeTotalFacialIndex(lm),
    lowerThirdBreakdown: computeLowerThirdBreakdown(lm),

    canthalTiltLeft: computeCanthalTilt(lm, 'left'),
    canthalTiltRight: computeCanthalTilt(lm, 'right'),
    eyeAspectRatio: computeEyeAspectRatio(lm),
    eyeSpacingRatio: computeEyeSpacingRatio(lm),
    scleralShow: computeScleralShow(lm),
    browEyeDistance: computeBrowEyeDistance(lm),
    eyebrowTilt: computeEyebrowTilt(lm),

    mouthToNoseWidth: computeMouthToNoseWidth(lm),
    lipRatio: computeLipRatio(lm),
    noseWidthRatio: computeNoseWidthRatio(lm),
    chinToPhiltrumRatio: computeChinToPhiltrumRatio(lm),

    bigonialBizygomaticRatio: computeBigonialBizygomaticRatio(lm),
    jawTaperRatio: computeJawTaperRatio(lm),
    jawFrontalAngle: computeJawFrontalAngle(lm),

    facialSymmetry: computeFacialSymmetry(lm),
    noseDeviation: computeNoseDeviation(lm),
    mouthCurvature: computeMouthCurvature(lm),
  };
}
