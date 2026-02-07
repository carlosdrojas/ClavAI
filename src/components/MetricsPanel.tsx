'use client';

import { useState } from 'react';
import type { Metrics, MetricRating, ScoreTier } from '@/types';
import { computeCompositeScore } from '@/lib/analysis';

type TierColor = 'red' | 'amber' | 'emerald' | 'violet';

interface MetricsPanelProps {
  metrics: Metrics | null;
  faceDetected: boolean;
}

interface MetricRowProps {
  label: string;
  value: string;
  rating: MetricRating;
  ideal: string;
}

const COLOR_STYLES: Record<TierColor, { bg: string; text: string; ring: string }> = {
  red: {
    bg: 'bg-red-50 dark:bg-red-900/30',
    text: 'text-red-700 dark:text-red-300',
    ring: 'ring-red-200 dark:ring-red-800',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-900/30',
    text: 'text-amber-700 dark:text-amber-300',
    ring: 'ring-amber-200 dark:ring-amber-800',
  },
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    ring: 'ring-emerald-200 dark:ring-emerald-800',
  },
  violet: {
    bg: 'bg-violet-50 dark:bg-violet-900/30',
    text: 'text-violet-700 dark:text-violet-300',
    ring: 'ring-violet-200 dark:ring-violet-800',
  },
};

function tierColor(tier: ScoreTier): TierColor {
  switch (tier) {
    case 'Subhuman':
    case 'Sub 3':
    case 'Sub 5':
      return 'red';
    case 'LTN':
    case 'MTN':
      return 'amber';
    case 'HTN':
    case 'Chadlike':
      return 'emerald';
    case 'Chad':
    case 'True Adam':
      return 'violet';
  }
}

function ratingColor(rating: MetricRating) {
  return {
    good: 'text-emerald-600 dark:text-emerald-400',
    average: 'text-amber-600 dark:text-amber-400',
    below: 'text-red-600 dark:text-red-400',
  }[rating];
}

function ratingDot(rating: MetricRating) {
  return {
    good: 'bg-emerald-500',
    average: 'bg-amber-500',
    below: 'bg-red-500',
  }[rating];
}

function MetricRow({ label, value, rating, ideal }: MetricRowProps) {
  return (
    <div className="flex items-center justify-between py-1">
      <div className="flex items-center gap-2">
        <span className={`inline-block h-1.5 w-1.5 rounded-full ${ratingDot(rating)}`} />
        <span className="text-xs text-slate-600 dark:text-slate-300">{label}</span>
      </div>
      <div className="text-right">
        <span className={`text-xs font-medium ${ratingColor(rating)}`}>{value}</span>
        <span className="ml-1.5 text-[10px] text-slate-400">({ideal})</span>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-slate-100 dark:border-slate-700">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-2 text-left"
        aria-expanded={open}
      >
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <svg
          className={`h-3 w-3 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && <div className="px-4 pb-2">{children}</div>}
    </div>
  );
}

export function MetricsPanel({ metrics, faceDetected }: MetricsPanelProps) {
  if (!faceDetected || !metrics) {
    return (
      <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-800">
        <p className="text-center text-sm text-slate-400">
          No face detected. Position yourself in front of the camera.
        </p>
      </div>
    );
  }

  const m = metrics;
  const score = computeCompositeScore(m);
  const colors = COLOR_STYLES[tierColor(score.tier)];

  return (
    <div className="rounded-xl bg-white shadow-sm dark:bg-slate-800">
      <div className="px-4 py-3">
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Facial Analysis
        </span>
      </div>

      {/* Composite Score */}
      <div className={`mx-4 mb-3 flex items-center justify-between rounded-lg px-4 py-3 ring-1 ${colors.bg} ${colors.ring}`}>
        <div className="flex flex-col">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Composite Score</span>
          <span className={`text-2xl font-bold ${colors.text}`}>{score.display}</span>
        </div>
        <div className={`rounded-md px-3 py-1 text-sm font-semibold ${colors.bg} ${colors.text}`}>
          {score.tier}
        </div>
      </div>

      <Section title="Proportions" defaultOpen>
        <MetricRow
          label="Facial Thirds"
          value={`${m.facialThirds.upper}/${m.facialThirds.middle}/${m.facialThirds.lower}`}
          rating={m.facialThirds.rating}
          ideal="~33 each"
        />
        <MetricRow label="FWHR" value={m.fwhr.display} rating={m.fwhr.rating} ideal="1.8–2.0" />
        <MetricRow label="Midface Ratio" value={m.midfaceRatio.display} rating={m.midfaceRatio.rating} ideal="0.95–1.05" />
        <MetricRow label="Facial Index" value={m.totalFacialIndex.display} rating={m.totalFacialIndex.rating} ideal="1.3–1.4" />
        <MetricRow label="Lower Third" value={m.lowerThirdBreakdown.display} rating={m.lowerThirdBreakdown.rating} ideal="0.28–0.40" />
      </Section>

      <Section title="Eyes" defaultOpen>
        <MetricRow label="Canthal Tilt (L)" value={m.canthalTiltLeft.display} rating={m.canthalTiltLeft.rating} ideal="2–8°" />
        <MetricRow label="Canthal Tilt (R)" value={m.canthalTiltRight.display} rating={m.canthalTiltRight.rating} ideal="2–8°" />
        <MetricRow label="Eye Aspect" value={m.eyeAspectRatio.display} rating={m.eyeAspectRatio.rating} ideal="3.0–3.5" />
        <MetricRow label="Eye Spacing" value={m.eyeSpacingRatio.display} rating={m.eyeSpacingRatio.rating} ideal="~1.0" />
        <MetricRow label="Scleral Show" value={m.scleralShow.display} rating={m.scleralShow.rating} ideal="None" />
        <MetricRow label="Brow-Eye Dist" value={m.browEyeDistance.display} rating={m.browEyeDistance.rating} ideal="0.8–1.5" />
        <MetricRow label="Brow Tilt" value={m.eyebrowTilt.display} rating={m.eyebrowTilt.rating} ideal="5–13°" />
      </Section>

      <Section title="Nose & Mouth">
        <MetricRow label="Mouth/Nose Width" value={m.mouthToNoseWidth.display} rating={m.mouthToNoseWidth.rating} ideal="1.4–1.6" />
        <MetricRow label="Lip Ratio" value={m.lipRatio.display} rating={m.lipRatio.rating} ideal="1.4–1.6" />
        <MetricRow label="Nose Width" value={m.noseWidthRatio.display} rating={m.noseWidthRatio.rating} ideal="~0.25" />
        <MetricRow label="Chin/Philtrum" value={m.chinToPhiltrumRatio.display} rating={m.chinToPhiltrumRatio.rating} ideal="2.0–2.5" />
      </Section>

      <Section title="Jaw">
        <MetricRow label="Bigonial/Bizyg" value={m.bigonialBizygomaticRatio.display} rating={m.bigonialBizygomaticRatio.rating} ideal="0.75–0.85" />
        <MetricRow label="Jaw Taper" value={m.jawTaperRatio.display} rating={m.jawTaperRatio.rating} ideal="0.70–0.85" />
        <MetricRow label="Jaw Angle" value={m.jawFrontalAngle.display} rating={m.jawFrontalAngle.rating} ideal="60–75°" />
      </Section>

      <Section title="Symmetry">
        <MetricRow label="Facial Symmetry" value={m.facialSymmetry.display} rating={m.facialSymmetry.rating} ideal="Low" />
        <MetricRow label="Nose Deviation" value={m.noseDeviation.display} rating={m.noseDeviation.rating} ideal="Centered" />
        <MetricRow label="Mouth Curve" value={m.mouthCurvature.display} rating={m.mouthCurvature.rating} ideal="≥ 0°" />
      </Section>
    </div>
  );
}
