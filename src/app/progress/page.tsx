'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Snapshot } from '@/types';
import { getSnapshots, deleteSnapshot } from '@/lib/storage';
import { computeCompositeScore } from '@/lib/analysis';

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function MetricBadge({
  label,
  value,
  good,
}: {
  label: string;
  value: string;
  good: boolean;
}) {
  return (
    <span
      className={`inline-block rounded px-1.5 py-0.5 text-xs ${
        good
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
      }`}
    >
      {label}: {value}
    </span>
  );
}

export default function ProgressPage() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);

  useEffect(() => {
    setSnapshots(getSnapshots());
  }, []);

  const handleDelete = (id: string) => {
    deleteSnapshot(id);
    setSnapshots(getSnapshots());
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">Progress</h1>
        <p className="text-sm text-slate-500">
          Track your facial analysis snapshots over time.
        </p>
      </div>

      {snapshots.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm dark:bg-slate-800">
          <p className="text-slate-400">No snapshots yet.</p>
          <Link
            href="/"
            className="mt-3 inline-block text-sm text-brand-600 hover:underline"
          >
            Go take your first snapshot
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {snapshots.map((snap) => {
            const m = snap.metrics;

            return (
              <div
                key={snap.id}
                className="flex gap-3 rounded-xl bg-white p-3 shadow-sm dark:bg-slate-800"
              >
                {/* Thumbnail */}
                {snap.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={snap.thumbnail}
                    alt={`Snapshot from ${formatDate(snap.timestamp)}`}
                    className="h-20 w-20 flex-shrink-0 rounded-lg object-cover"
                    style={{ transform: 'scaleX(-1)' }}
                  />
                ) : (
                  <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-700">
                    <span className="text-xs text-slate-400">No img</span>
                  </div>
                )}

                {/* Details */}
                <div className="flex flex-1 flex-col gap-1.5">
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      {formatDate(snap.timestamp)}
                    </span>
                    <button
                      onClick={() => handleDelete(snap.id)}
                      className="text-xs text-slate-400 hover:text-red-500"
                      aria-label="Delete snapshot"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <MetricBadge
                      label="Score"
                      value={`${computeCompositeScore(m).display} (${computeCompositeScore(m).tier})`}
                      good={computeCompositeScore(m).value >= 5}
                    />
                    <MetricBadge
                      label="FWHR"
                      value={m.fwhr.display}
                      good={m.fwhr.rating === 'good'}
                    />
                    <MetricBadge
                      label="Symmetry"
                      value={m.facialSymmetry.display}
                      good={m.facialSymmetry.rating === 'good'}
                    />
                    <MetricBadge
                      label="Canthal"
                      value={m.canthalTiltLeft.display}
                      good={m.canthalTiltLeft.rating === 'good'}
                    />
                    <MetricBadge
                      label="Jaw"
                      value={m.bigonialBizygomaticRatio.display}
                      good={m.bigonialBizygomaticRatio.rating === 'good'}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
