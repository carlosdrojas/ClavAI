'use client';

import {
  FaceLandmarker,
  FilesetResolver,
  type FaceLandmarkerResult,
} from '@mediapipe/tasks-vision';

let landmarker: FaceLandmarker | null = null;
let initPromise: Promise<FaceLandmarker> | null = null;

/** Initialize the MediaPipe FaceLandmarker. Cached singleton. */
export async function initFaceLandmarker(): Promise<FaceLandmarker> {
  if (landmarker) return landmarker;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm',
    );

    landmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: false,
    });

    return landmarker;
  })();

  return initPromise;
}

/** Run detection on a video frame. */
export function detectFace(
  video: HTMLVideoElement,
  timestampMs: number,
): FaceLandmarkerResult | null {
  if (!landmarker) return null;
  try {
    return landmarker.detectForVideo(video, timestampMs);
  } catch {
    return null;
  }
}

/** Cleanup. */
export function disposeFaceLandmarker(): void {
  landmarker?.close();
  landmarker = null;
  initPromise = null;
}
