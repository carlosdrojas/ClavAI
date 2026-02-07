'use client';

import type { Metrics } from '@/types';
import { getTopObservations } from '@/lib/analysis';

interface AnalysisSummaryProps {
  metrics: Metrics | null;
  faceDetected: boolean;
}

export function AnalysisSummary({ metrics, faceDetected }: AnalysisSummaryProps) {
  if (!faceDetected || !metrics) return null;

  const observations = getTopObservations(metrics, 3);

  if (observations.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {observations.map((obs) => {
        const bg =
          obs.rating === 'good'
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
            : obs.rating === 'average'
              ? 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'
              : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300';
        return (
          <div
            key={obs.id}
            className={`rounded-lg px-4 py-2 text-center text-sm ${bg}`}
          >
            {obs.message}
          </div>
        );
      })}
    </div>
  );
}
