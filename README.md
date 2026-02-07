# ClavAI — Presentation Coach

Real-time face-tracking overlays and presentation coaching metrics, running 100% client-side. Built with Next.js, MediaPipe FaceMesh, and Tailwind CSS.

## Features

- **Live face landmark detection** via MediaPipe FaceLandmarker (GPU-accelerated)
- **Canvas overlay** with subtle mesh + key points
- **Real-time metrics**: head tilt, centering, distance proxy, symmetry, lighting balance
- **Coaching cues**: actionable tips like "Level your head", "Center your face"
- **Snapshot & progress tracking**: capture frames with metrics, view timeline
- **Privacy-first**: all processing on-device, no data leaves your browser
- **PWA**: installable, works offline for cached pages
- **Mobile-first**: optimized for iOS Safari and Android Chrome

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Open http://localhost:3000
```

## Scripts

| Command          | Description                     |
| ---------------- | ------------------------------- |
| `npm run dev`    | Start development server        |
| `npm run build`  | Production build                |
| `npm start`      | Start production server         |
| `npm test`       | Run unit tests (Vitest)         |
| `npm run lint`   | Lint + format check             |
| `npm run lint:fix` | Auto-fix lint + formatting    |

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout with navbar + PWA
│   ├── page.tsx            # Home: camera + metrics + coaching
│   ├── progress/page.tsx   # Snapshot timeline + comparisons
│   └── about/page.tsx      # Privacy, metric explanations, disclaimers
├── components/             # React components
│   ├── CameraView.tsx      # Main camera + overlay + controls
│   ├── MetricsPanel.tsx    # Collapsible metrics display
│   ├── CoachingCue.tsx     # Actionable coaching tips
│   ├── Navbar.tsx          # Top navigation bar
│   ├── PrivacyBadge.tsx    # Privacy indicator
│   ├── PWAInstallPrompt.tsx # Install prompt UX
│   └── PWARegistrar.tsx    # Service worker registration
├── hooks/                  # Custom React hooks
│   ├── useCamera.ts        # Camera access + permission handling
│   ├── useFaceDetector.ts  # Face detection loop + metric computation
│   ├── useSnapshots.ts     # Snapshot CRUD
│   └── usePWA.ts           # Service worker registration
├── lib/                    # Pure logic modules
│   ├── metrics.ts          # Metric calculation functions
│   ├── coaching.ts         # Coaching rules engine
│   ├── drawing.ts          # Canvas overlay rendering
│   ├── faceDetector.ts     # MediaPipe FaceLandmarker wrapper
│   ├── storage.ts          # localStorage snapshot persistence
│   └── __tests__/          # Unit tests
│       ├── metrics.test.ts
│       └── coaching.test.ts
└── types/
    └── index.ts            # TypeScript type definitions
```

## Metrics Explained

| Metric            | What it measures                                    | Ideal |
| ----------------- | --------------------------------------------------- | ----- |
| Head Tilt         | Roll angle from eye landmarks (degrees)             | ~0°   |
| Centering         | Face centroid distance from frame center (0-100%)   | <8%   |
| Distance Proxy    | Inter-ocular distance / frame width                 | 6-18  |
| Symmetry          | Average mirrored landmark deviation                 | <1    |
| Lighting Balance  | Left vs right cheek brightness difference (0-255)   | <15   |

## Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Or connect your GitHub repo at https://vercel.com/new
```

No environment variables or backend needed — the app is fully static/client-side.

## Browser Compatibility

- **iOS Safari 15+**: Requires `playsinline` + `muted` on video (handled automatically)
- **Android Chrome 90+**: Full support including GPU-accelerated face detection
- **Desktop Chrome/Firefox/Safari**: Full support

## Future Native App Path

The metric and coaching logic in `src/lib/metrics.ts` and `src/lib/coaching.ts` is framework-agnostic TypeScript with no DOM dependencies. To reuse in a native app:

- **React Native**: Import `metrics.ts` and `coaching.ts` directly. Replace MediaPipe with `react-native-vision-camera` + MLKit Face Detection or `expo-face-detector`. Feed detected landmarks through the same metric functions.
- **Swift (ARKit)**: Port the metric math to Swift. ARKit's `ARFaceAnchor` provides similar landmark data. The coaching rules translate directly.
- **Kotlin (ML Kit)**: Same approach — ML Kit Face Detection provides landmarks; port metric formulas.

The key insight: keep detection (platform-specific) separate from computation (portable math).

## License

MIT
