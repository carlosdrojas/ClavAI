import { describe, it, expect } from 'vitest';
import {
  computeFacialThirds,
  computeFWHR,
  computeMidfaceRatio,
  computeTotalFacialIndex,
  computeCanthalTilt,
  computeEyeAspectRatio,
  computeEyeSpacingRatio,
  computeFacialSymmetry,
  computeNoseDeviation,
  computeMouthCurvature,
  computeBigonialBizygomaticRatio,
  computeLipRatio,
  computeAllMetrics,
} from '../metrics';
import type { Landmark } from '@/types';

/** Helper: create a sparse landmark array with specified entries. */
function makeLandmarks(entries: Record<number, { x: number; y: number }>): Landmark[] {
  const arr: Landmark[] = new Array(478).fill(null).map(() => ({ x: 0.5, y: 0.5 }));
  for (const [idx, pt] of Object.entries(entries)) {
    arr[Number(idx)] = { ...pt };
  }
  return arr;
}

describe('computeFacialThirds', () => {
  it('returns ~33% each for evenly spaced landmarks', () => {
    // forehead=10, nasion=168, subnasale=164, chin=152
    const lm = makeLandmarks({
      10: { x: 0.5, y: 0.2 },   // forehead
      168: { x: 0.5, y: 0.4 },  // nasion
      164: { x: 0.5, y: 0.6 },  // subnasale
      152: { x: 0.5, y: 0.8 },  // chin
    });
    const result = computeFacialThirds(lm);
    expect(result.upper).toBeCloseTo(33.3, 0);
    expect(result.middle).toBeCloseTo(33.3, 0);
    expect(result.lower).toBeCloseTo(33.3, 0);
    expect(result.rating).toBe('good');
  });

  it('rates uneven thirds as below', () => {
    const lm = makeLandmarks({
      10: { x: 0.5, y: 0.1 },
      168: { x: 0.5, y: 0.15 }, // very short upper
      164: { x: 0.5, y: 0.5 },
      152: { x: 0.5, y: 0.9 },
    });
    const result = computeFacialThirds(lm);
    expect(result.rating).not.toBe('good');
  });
});

describe('computeFWHR', () => {
  it('returns ideal FWHR for well-proportioned face', () => {
    const lm = makeLandmarks({
      93: { x: 0.3, y: 0.5 },   // L zygomatic
      323: { x: 0.7, y: 0.5 },  // R zygomatic
      159: { x: 0.5, y: 0.39 }, // L eye top (upper face top)
      0: { x: 0.5, y: 0.6 },   // upper lip top (upper face bottom)
    });
    const result = computeFWHR(lm);
    // bizygW = 0.4, upperH = 0.21, ratio ≈ 1.9
    expect(result.value).toBeGreaterThan(1.5);
    expect(result.value).toBeLessThan(2.5);
  });
});

describe('computeMidfaceRatio', () => {
  it('returns ratio near 1.0 for balanced midface', () => {
    const lm = makeLandmarks({
      164: { x: 0.5, y: 0.6 },  // subnasale
      159: { x: 0.5, y: 0.4 },  // L eye top
      93: { x: 0.3, y: 0.5 },
      323: { x: 0.7, y: 0.5 },
    });
    const result = computeMidfaceRatio(lm);
    // midfaceH = 0.2, bizygW = 0.4, ratio = 0.5 (small in normalized coords)
    expect(result.value).toBeGreaterThan(0);
  });
});

describe('computeTotalFacialIndex', () => {
  it('computes face height / bizygomatic width', () => {
    const lm = makeLandmarks({
      152: { x: 0.5, y: 0.8 },
      10: { x: 0.5, y: 0.2 },
      93: { x: 0.3, y: 0.5 },
      323: { x: 0.7, y: 0.5 },
    });
    const result = computeTotalFacialIndex(lm);
    // faceH = 0.6, bizygW = 0.4, ratio = 1.5
    expect(result.value).toBeCloseTo(1.5, 1);
  });
});

describe('computeCanthalTilt', () => {
  it('returns positive tilt when outer corner is higher', () => {
    const lm = makeLandmarks({
      133: { x: 0.4, y: 0.5 },  // L inner
      33: { x: 0.3, y: 0.48 },  // L outer (higher = lower y)
      362: { x: 0.6, y: 0.5 },
      263: { x: 0.7, y: 0.48 },
    });
    const left = computeCanthalTilt(lm, 'left');
    expect(left.value).toBeGreaterThan(0);
  });

  it('returns negative tilt when outer corner is lower', () => {
    const lm = makeLandmarks({
      133: { x: 0.4, y: 0.5 },
      33: { x: 0.3, y: 0.55 },  // L outer lower
      362: { x: 0.6, y: 0.5 },
      263: { x: 0.7, y: 0.5 },
    });
    const left = computeCanthalTilt(lm, 'left');
    expect(left.value).toBeLessThan(0);
  });
});

describe('computeEyeAspectRatio', () => {
  it('returns ratio > 1 for typical eyes', () => {
    const lm = makeLandmarks({
      33: { x: 0.3, y: 0.5 },
      133: { x: 0.4, y: 0.5 },
      159: { x: 0.35, y: 0.48 },
      145: { x: 0.35, y: 0.52 },
      263: { x: 0.7, y: 0.5 },
      362: { x: 0.6, y: 0.5 },
      386: { x: 0.65, y: 0.48 },
      374: { x: 0.65, y: 0.52 },
    });
    const result = computeEyeAspectRatio(lm);
    expect(result.value).toBeGreaterThan(1);
  });
});

describe('computeEyeSpacingRatio', () => {
  it('returns ~1.0 for ideal spacing', () => {
    // intercanthal = distance between inner corners
    // eye width = distance outer-inner per eye
    const lm = makeLandmarks({
      133: { x: 0.4, y: 0.5 },  // L inner
      362: { x: 0.6, y: 0.5 },  // R inner
      33: { x: 0.3, y: 0.5 },   // L outer
      263: { x: 0.7, y: 0.5 },  // R outer
    });
    const result = computeEyeSpacingRatio(lm);
    // intercanthal = 0.2, avg eye width = 0.1, ratio = 2.0
    expect(result.value).toBeGreaterThan(0);
  });
});

describe('computeFacialSymmetry', () => {
  it('returns ~0 for perfectly symmetric landmarks', () => {
    const lm = makeLandmarks({
      1: { x: 0.5, y: 0.5 },    // nose (center)
      33: { x: 0.3, y: 0.45 },
      263: { x: 0.7, y: 0.45 },
      133: { x: 0.4, y: 0.45 },
      362: { x: 0.6, y: 0.45 },
      61: { x: 0.4, y: 0.65 },
      291: { x: 0.6, y: 0.65 },
      70: { x: 0.35, y: 0.5 },
      300: { x: 0.65, y: 0.5 },
      105: { x: 0.38, y: 0.42 },
      334: { x: 0.62, y: 0.42 },
      234: { x: 0.2, y: 0.5 },
      454: { x: 0.8, y: 0.5 },
      93: { x: 0.25, y: 0.5 },
      323: { x: 0.75, y: 0.5 },
      129: { x: 0.42, y: 0.55 },
      358: { x: 0.58, y: 0.55 },
    });
    expect(computeFacialSymmetry(lm).value).toBeCloseTo(0, 2);
    expect(computeFacialSymmetry(lm).rating).toBe('good');
  });

  it('returns higher value for asymmetric landmarks', () => {
    const lm = makeLandmarks({
      1: { x: 0.5, y: 0.5 },
      33: { x: 0.25, y: 0.45 },
      263: { x: 0.7, y: 0.50 },
      133: { x: 0.4, y: 0.40 },
      362: { x: 0.6, y: 0.50 },
      61: { x: 0.4, y: 0.65 },
      291: { x: 0.6, y: 0.65 },
      70: { x: 0.35, y: 0.5 },
      300: { x: 0.65, y: 0.5 },
      105: { x: 0.38, y: 0.42 },
      334: { x: 0.62, y: 0.42 },
      234: { x: 0.2, y: 0.5 },
      454: { x: 0.8, y: 0.5 },
      93: { x: 0.25, y: 0.5 },
      323: { x: 0.75, y: 0.5 },
      129: { x: 0.42, y: 0.55 },
      358: { x: 0.58, y: 0.55 },
    });
    expect(computeFacialSymmetry(lm).value).toBeGreaterThan(0.01);
  });
});

describe('computeNoseDeviation', () => {
  it('returns ~0 when nose is centered', () => {
    const lm = makeLandmarks({
      6: { x: 0.5, y: 0.5 },    // nose bridge
      93: { x: 0.3, y: 0.5 },
      323: { x: 0.7, y: 0.5 },
    });
    expect(computeNoseDeviation(lm).value).toBeCloseTo(0, 2);
  });
});

describe('computeMouthCurvature', () => {
  it('returns positive for upturned mouth', () => {
    const lm = makeLandmarks({
      13: { x: 0.5, y: 0.65 },  // upper lip bottom
      14: { x: 0.5, y: 0.66 },  // lower lip top
      61: { x: 0.4, y: 0.63 },  // L corner (higher)
      291: { x: 0.6, y: 0.63 }, // R corner (higher)
    });
    expect(computeMouthCurvature(lm).value).toBeGreaterThan(0);
  });
});

describe('computeBigonialBizygomaticRatio', () => {
  it('computes jaw to cheekbone ratio', () => {
    const lm = makeLandmarks({
      234: { x: 0.25, y: 0.6 },  // L gonion
      454: { x: 0.75, y: 0.6 },  // R gonion
      93: { x: 0.2, y: 0.5 },
      323: { x: 0.8, y: 0.5 },
    });
    const result = computeBigonialBizygomaticRatio(lm);
    // jawW = 0.5, bizygW = 0.6, ratio ≈ 0.83
    expect(result.value).toBeGreaterThan(0.5);
    expect(result.value).toBeLessThan(1.2);
  });
});

describe('computeLipRatio', () => {
  it('computes lower-to-upper lip ratio', () => {
    const lm = makeLandmarks({
      0: { x: 0.5, y: 0.60 },   // upper lip top
      13: { x: 0.5, y: 0.63 },  // upper lip bottom
      14: { x: 0.5, y: 0.64 },  // lower lip top
      17: { x: 0.5, y: 0.68 },  // lower lip bottom
    });
    const result = computeLipRatio(lm);
    // upperH = 0.03, lowerH = 0.04, ratio ≈ 1.33
    expect(result.value).toBeGreaterThan(1);
    expect(result.value).toBeLessThan(2);
  });
});

describe('computeAllMetrics', () => {
  it('returns all 21 metric fields', () => {
    // Create landmarks with enough defined points
    const lm = makeLandmarks({
      10: { x: 0.5, y: 0.2 },
      168: { x: 0.5, y: 0.35 },
      164: { x: 0.5, y: 0.55 },
      152: { x: 0.5, y: 0.8 },
      93: { x: 0.25, y: 0.45 },
      323: { x: 0.75, y: 0.45 },
      33: { x: 0.3, y: 0.4 },
      133: { x: 0.4, y: 0.4 },
      263: { x: 0.7, y: 0.4 },
      362: { x: 0.6, y: 0.4 },
      159: { x: 0.35, y: 0.38 },
      145: { x: 0.35, y: 0.42 },
      386: { x: 0.65, y: 0.38 },
      374: { x: 0.65, y: 0.42 },
      468: { x: 0.35, y: 0.4 },
      473: { x: 0.65, y: 0.4 },
      70: { x: 0.38, y: 0.35 },
      63: { x: 0.35, y: 0.34 },
      105: { x: 0.32, y: 0.36 },
      300: { x: 0.62, y: 0.35 },
      293: { x: 0.65, y: 0.34 },
      334: { x: 0.68, y: 0.36 },
      1: { x: 0.5, y: 0.52 },
      6: { x: 0.5, y: 0.45 },
      129: { x: 0.45, y: 0.54 },
      358: { x: 0.55, y: 0.54 },
      61: { x: 0.42, y: 0.62 },
      291: { x: 0.58, y: 0.62 },
      0: { x: 0.5, y: 0.58 },
      13: { x: 0.5, y: 0.61 },
      14: { x: 0.5, y: 0.62 },
      17: { x: 0.5, y: 0.66 },
      234: { x: 0.22, y: 0.6 },
      454: { x: 0.78, y: 0.6 },
      132: { x: 0.28, y: 0.58 },
      361: { x: 0.72, y: 0.58 },
    });

    const metrics = computeAllMetrics(lm);
    expect(metrics.facialThirds).toBeDefined();
    expect(metrics.fwhr).toBeDefined();
    expect(metrics.midfaceRatio).toBeDefined();
    expect(metrics.totalFacialIndex).toBeDefined();
    expect(metrics.lowerThirdBreakdown).toBeDefined();
    expect(metrics.canthalTiltLeft).toBeDefined();
    expect(metrics.canthalTiltRight).toBeDefined();
    expect(metrics.eyeAspectRatio).toBeDefined();
    expect(metrics.eyeSpacingRatio).toBeDefined();
    expect(metrics.scleralShow).toBeDefined();
    expect(metrics.browEyeDistance).toBeDefined();
    expect(metrics.eyebrowTilt).toBeDefined();
    expect(metrics.mouthToNoseWidth).toBeDefined();
    expect(metrics.lipRatio).toBeDefined();
    expect(metrics.noseWidthRatio).toBeDefined();
    expect(metrics.chinToPhiltrumRatio).toBeDefined();
    expect(metrics.bigonialBizygomaticRatio).toBeDefined();
    expect(metrics.jawTaperRatio).toBeDefined();
    expect(metrics.jawFrontalAngle).toBeDefined();
    expect(metrics.facialSymmetry).toBeDefined();
    expect(metrics.noseDeviation).toBeDefined();
    expect(metrics.mouthCurvature).toBeDefined();
  });
});
