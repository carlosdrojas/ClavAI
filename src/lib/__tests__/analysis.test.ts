import { describe, it, expect } from 'vitest';
import { generateObservations, getTopObservations, computeCompositeScore } from '../analysis';
import type { Metrics, RatedMetric } from '@/types';

function makeRated(value: number, rating: 'good' | 'average' | 'below' = 'good'): RatedMetric {
  return { value, display: value.toFixed(2), rating };
}

const GOOD_METRICS: Metrics = {
  facialThirds: { upper: 33, middle: 33, lower: 34, rating: 'good' },
  fwhr: makeRated(1.9),
  midfaceRatio: makeRated(1.0),
  totalFacialIndex: makeRated(1.35),
  lowerThirdBreakdown: makeRated(0.33),
  canthalTiltLeft: makeRated(5),
  canthalTiltRight: makeRated(5),
  eyeAspectRatio: makeRated(3.2),
  eyeSpacingRatio: makeRated(1.0),
  scleralShow: makeRated(0),
  browEyeDistance: makeRated(1.1),
  eyebrowTilt: makeRated(8),
  mouthToNoseWidth: makeRated(1.5),
  lipRatio: makeRated(1.5),
  noseWidthRatio: makeRated(0.25),
  chinToPhiltrumRatio: makeRated(2.2),
  bigonialBizygomaticRatio: makeRated(0.8),
  jawTaperRatio: makeRated(0.78),
  jawFrontalAngle: makeRated(68),
  facialSymmetry: makeRated(0.005),
  noseDeviation: makeRated(0.01),
  mouthCurvature: makeRated(2),
};

describe('generateObservations', () => {
  it('generates observations for good metrics', () => {
    const obs = generateObservations(GOOD_METRICS);
    expect(obs.length).toBeGreaterThan(0);
    // Good metrics should still produce informational observations
    expect(obs.some((o) => o.rating === 'good')).toBe(true);
  });

  it('generates observations sorted by priority', () => {
    const obs = generateObservations(GOOD_METRICS);
    for (let i = 1; i < obs.length; i++) {
      expect(obs[i].priority).toBeGreaterThanOrEqual(obs[i - 1].priority);
    }
  });

  it('flags below-average metrics', () => {
    const metrics: Metrics = {
      ...GOOD_METRICS,
      fwhr: makeRated(1.4, 'below'),
      facialSymmetry: makeRated(0.05, 'below'),
    };
    const obs = generateObservations(metrics);
    expect(obs.some((o) => o.id === 'fwhr')).toBe(true);
    expect(obs.some((o) => o.id === 'symmetry')).toBe(true);
  });
});

describe('getTopObservations', () => {
  it('limits observations to n', () => {
    const top = getTopObservations(GOOD_METRICS, 2);
    expect(top.length).toBeLessThanOrEqual(2);
  });

  it('returns highest priority observations first', () => {
    const top = getTopObservations(GOOD_METRICS, 3);
    if (top.length >= 2) {
      expect(top[0].priority).toBeLessThanOrEqual(top[1].priority);
    }
  });
});

describe('computeCompositeScore', () => {
  it('returns True Adam tier for all-good metrics', () => {
    const score = computeCompositeScore(GOOD_METRICS);
    expect(score.value).toBe(10);
    expect(score.tier).toBe('True Adam');
    expect(score.display).toBe('10 / 10');
  });

  it('returns Subhuman tier for all-below metrics', () => {
    const belowMetrics: Metrics = {
      facialThirds: { upper: 20, middle: 50, lower: 30, rating: 'below' },
      fwhr: makeRated(1.2, 'below'),
      midfaceRatio: makeRated(0.7, 'below'),
      totalFacialIndex: makeRated(1.8, 'below'),
      lowerThirdBreakdown: makeRated(0.6, 'below'),
      canthalTiltLeft: makeRated(-5, 'below'),
      canthalTiltRight: makeRated(-5, 'below'),
      eyeAspectRatio: makeRated(2.0, 'below'),
      eyeSpacingRatio: makeRated(1.5, 'below'),
      scleralShow: makeRated(0.5, 'below'),
      browEyeDistance: makeRated(2.5, 'below'),
      eyebrowTilt: makeRated(25, 'below'),
      mouthToNoseWidth: makeRated(2.0, 'below'),
      lipRatio: makeRated(3.0, 'below'),
      noseWidthRatio: makeRated(0.4, 'below'),
      chinToPhiltrumRatio: makeRated(4.0, 'below'),
      bigonialBizygomaticRatio: makeRated(1.0, 'below'),
      jawTaperRatio: makeRated(1.0, 'below'),
      jawFrontalAngle: makeRated(90, 'below'),
      facialSymmetry: makeRated(0.05, 'below'),
      noseDeviation: makeRated(0.1, 'below'),
      mouthCurvature: makeRated(-10, 'below'),
    };
    const score = computeCompositeScore(belowMetrics);
    expect(score.value).toBe(0);
    expect(score.tier).toBe('Subhuman');
  });

  it('returns MTN tier for all-average metrics', () => {
    const avgMetrics: Metrics = {
      facialThirds: { upper: 25, middle: 40, lower: 35, rating: 'average' },
      fwhr: makeRated(1.7, 'average'),
      midfaceRatio: makeRated(0.85, 'average'),
      totalFacialIndex: makeRated(1.2, 'average'),
      lowerThirdBreakdown: makeRated(0.22, 'average'),
      canthalTiltLeft: makeRated(0, 'average'),
      canthalTiltRight: makeRated(0, 'average'),
      eyeAspectRatio: makeRated(2.6, 'average'),
      eyeSpacingRatio: makeRated(0.8, 'average'),
      scleralShow: makeRated(0.2, 'average'),
      browEyeDistance: makeRated(0.6, 'average'),
      eyebrowTilt: makeRated(3, 'average'),
      mouthToNoseWidth: makeRated(1.25, 'average'),
      lipRatio: makeRated(1.1, 'average'),
      noseWidthRatio: makeRated(0.18, 'average'),
      chinToPhiltrumRatio: makeRated(1.6, 'average'),
      bigonialBizygomaticRatio: makeRated(0.68, 'average'),
      jawTaperRatio: makeRated(0.63, 'average'),
      jawFrontalAngle: makeRated(52, 'average'),
      facialSymmetry: makeRated(0.015, 'average'),
      noseDeviation: makeRated(0.04, 'average'),
      mouthCurvature: makeRated(-2, 'average'),
    };
    const score = computeCompositeScore(avgMetrics);
    expect(score.value).toBe(5);
    expect(score.tier).toBe('MTN');
  });

  it('score is bounded between 0 and 10', () => {
    const score = computeCompositeScore(GOOD_METRICS);
    expect(score.value).toBeGreaterThanOrEqual(0);
    expect(score.value).toBeLessThanOrEqual(10);
  });
});
