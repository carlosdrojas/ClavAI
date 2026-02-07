'use client';

import { CameraView } from '@/components/CameraView';

export default function HomePage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="sr-only">ClavAI Presentation Coach</h1>
      <CameraView />
    </div>
  );
}
