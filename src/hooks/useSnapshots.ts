'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Snapshot, Metrics } from '@/types';
import { getSnapshots, saveSnapshot, deleteSnapshot, generateThumbnail } from '@/lib/storage';

export function useSnapshots() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);

  useEffect(() => {
    setSnapshots(getSnapshots());
  }, []);

  const takeSnapshot = useCallback(
    (video: HTMLVideoElement, metrics: Metrics) => {
      const snap: Snapshot = {
        id: `snap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        metrics,
        thumbnail: generateThumbnail(video),
      };
      saveSnapshot(snap);
      setSnapshots(getSnapshots());
      return snap;
    },
    [],
  );

  const removeSnapshot = useCallback((id: string) => {
    deleteSnapshot(id);
    setSnapshots(getSnapshots());
  }, []);

  return { snapshots, takeSnapshot, removeSnapshot };
}
