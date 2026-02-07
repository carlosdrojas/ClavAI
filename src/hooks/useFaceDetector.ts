'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Landmark, Metrics } from '@/types';
import { initFaceLandmarker, detectFace, disposeFaceLandmarker } from '@/lib/faceDetector';
import { computeAllMetrics } from '@/lib/metrics';
import { drawLandmarks } from '@/lib/drawing';

interface UseFaceDetectorOptions {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  enabled: boolean;
}

interface UseFaceDetectorReturn {
  metrics: Metrics | null;
  landmarks: Landmark[] | null;
  isModelLoading: boolean;
  modelError: string | null;
  faceDetected: boolean;
}

export function useFaceDetector({
  videoRef,
  canvasRef,
  enabled,
}: UseFaceDetectorOptions): UseFaceDetectorReturn {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [landmarks, setLandmarks] = useState<Landmark[] | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);

  const metricsRef = useRef<Metrics | null>(null);
  const landmarksRef = useRef<Landmark[] | null>(null);
  const animFrameRef = useRef<number>(0);
  const lastStateUpdateRef = useRef<number>(0);

  // State update throttle interval (ms) — ~12 Hz
  const STATE_UPDATE_INTERVAL = 80;

  const loop = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !enabled || video.readyState < 2) {
      animFrameRef.current = requestAnimationFrame(loop);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      animFrameRef.current = requestAnimationFrame(loop);
      return;
    }

    // Ensure canvas matches video dimensions
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const result = detectFace(video, performance.now());

    if (result && result.faceLandmarks && result.faceLandmarks.length > 0) {
      const lm = result.faceLandmarks[0] as Landmark[];
      landmarksRef.current = lm;

      // Draw analysis overlay
      drawLandmarks(ctx, lm, canvas.width, canvas.height);

      // Compute all facial analysis metrics
      metricsRef.current = computeAllMetrics(lm);

      // Throttled React state updates
      const now = performance.now();
      if (now - lastStateUpdateRef.current > STATE_UPDATE_INTERVAL) {
        lastStateUpdateRef.current = now;
        setMetrics({ ...metricsRef.current });
        setLandmarks([...lm]);
        setFaceDetected(true);
      }
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      landmarksRef.current = null;

      const now = performance.now();
      if (now - lastStateUpdateRef.current > STATE_UPDATE_INTERVAL) {
        lastStateUpdateRef.current = now;
        setFaceDetected(false);
      }
    }

    animFrameRef.current = requestAnimationFrame(loop);
  }, [videoRef, canvasRef, enabled]);

  // Init model when enabled
  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    setIsModelLoading(true);
    setModelError(null);

    initFaceLandmarker()
      .then(() => {
        if (!cancelled) {
          setIsModelLoading(false);
          animFrameRef.current = requestAnimationFrame(loop);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setModelError(err instanceof Error ? err.message : 'Failed to load face model');
          setIsModelLoading(false);
        }
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [enabled, loop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      disposeFaceLandmarker();
    };
  }, []);

  return { metrics, landmarks, isModelLoading, modelError, faceDetected };
}
