'use client';

import { useRef } from 'react';
import { useCamera } from '@/hooks/useCamera';
import { useFaceDetector } from '@/hooks/useFaceDetector';
import { useSnapshots } from '@/hooks/useSnapshots';
import { MetricsPanel } from './MetricsPanel';
import { AnalysisSummary } from './AnalysisSummary';
import { PrivacyBadge } from './PrivacyBadge';
import type { Metrics } from '@/types';

export function CameraView() {
  const { videoRef, status, error, start, stop, switchCamera } = useCamera();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const metricsRef = useRef<Metrics | null>(null);

  const isActive = status === 'active';

  const { metrics, isModelLoading, modelError, faceDetected } = useFaceDetector({
    videoRef,
    canvasRef,
    enabled: isActive,
  });

  const { takeSnapshot } = useSnapshots();

  // Keep a ref to latest metrics for snapshot
  if (metrics) metricsRef.current = metrics;

  const handleSnapshot = () => {
    if (videoRef.current && metricsRef.current) {
      takeSnapshot(videoRef.current, metricsRef.current);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Camera feed */}
      <div className="camera-container aspect-[4/3] rounded-xl bg-slate-900">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`${isActive ? 'block' : 'hidden'}`}
          style={{ transform: 'scaleX(-1)' }}
        />
        <canvas
          ref={canvasRef}
          className={`${isActive ? 'block' : 'hidden'}`}
          style={{ transform: 'scaleX(-1)' }}
        />

        {/* Idle state */}
        {status === 'idle' && (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-slate-400">Camera is off. Tap Start to begin.</p>
          </div>
        )}

        {/* Loading */}
        {status === 'requesting' && (
          <div className="flex h-full items-center justify-center">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
              <p className="text-sm text-slate-400">Requesting camera access...</p>
            </div>
          </div>
        )}

        {/* Model loading overlay */}
        {isActive && isModelLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <div className="flex items-center gap-2 rounded-lg bg-black/60 px-4 py-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <p className="text-sm text-white">Loading face model...</p>
            </div>
          </div>
        )}

        {/* Face not detected indicator */}
        {isActive && !isModelLoading && !faceDetected && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-lg bg-black/60 px-3 py-1.5">
            <p className="text-xs text-white/80">No face detected</p>
          </div>
        )}
      </div>

      {/* Error display */}
      {(error || modelError) && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          {error || modelError}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {status !== 'active' ? (
          <button
            onClick={start}
            disabled={status === 'requesting'}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
          >
            Start Camera
          </button>
        ) : (
          <>
            <button
              onClick={stop}
              className="rounded-lg bg-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200"
            >
              Stop
            </button>
            <button
              onClick={switchCamera}
              className="rounded-lg bg-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200"
              title="Switch camera"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
            <button
              onClick={handleSnapshot}
              disabled={!faceDetected}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
            >
              Take Snapshot
            </button>
          </>
        )}
      </div>

      {/* Analysis summary */}
      {isActive && <AnalysisSummary metrics={metrics} faceDetected={faceDetected} />}

      {/* Metrics panel */}
      {isActive && <MetricsPanel metrics={metrics} faceDetected={faceDetected} />}

      {/* Privacy badge */}
      <div className="flex justify-center">
        <PrivacyBadge />
      </div>
    </div>
  );
}
