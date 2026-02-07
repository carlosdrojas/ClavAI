import type { Snapshot } from '@/types';

const STORAGE_KEY = 'clavai_snapshots';

/** Get all snapshots sorted by timestamp descending. */
export function getSnapshots(): Snapshot[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: Snapshot[] = JSON.parse(raw);
    return parsed.sort((a, b) => b.timestamp - a.timestamp);
  } catch {
    return [];
  }
}

/** Save a new snapshot. */
export function saveSnapshot(snapshot: Snapshot): void {
  const existing = getSnapshots();
  existing.unshift(snapshot);
  // Keep max 50 snapshots
  const trimmed = existing.slice(0, 50);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

/** Delete a snapshot by id. */
export function deleteSnapshot(id: string): void {
  const existing = getSnapshots().filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
}

/** Generate a small thumbnail from a canvas. Returns base64 JPEG. */
export function generateThumbnail(
  video: HTMLVideoElement,
  maxWidth: number = 160,
): string {
  const canvas = document.createElement('canvas');
  const scale = maxWidth / video.videoWidth;
  canvas.width = maxWidth;
  canvas.height = Math.round(video.videoHeight * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.6);
}
