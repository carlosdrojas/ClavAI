import type { Landmark } from '@/types';

// Key landmark indices for analysis overlay
const FOREHEAD = 10;
const NASION = 168;
const SUBNASALE = 164;
const CHIN = 152;
const L_ZYGOMATIC = 93;
const R_ZYGOMATIC = 323;
const L_EYE_INNER = 133;
const L_EYE_OUTER = 33;
const R_EYE_INNER = 362;
const R_EYE_OUTER = 263;
const L_EYE_TOP = 159;
const R_EYE_TOP = 386;
const NOSE_TIP = 1;

interface DrawOptions {
  lineColor?: string;
  lineAlpha?: number;
  pointColor?: string;
  pointSize?: number;
}

/** Draw facial analysis overlay on canvas. */
export function drawLandmarks(
  ctx: CanvasRenderingContext2D,
  landmarks: Landmark[],
  width: number,
  height: number,
  opts: DrawOptions = {},
): void {
  const {
    lineColor = '#3b82f6',
    lineAlpha = 0.5,
    pointColor = '#60a5fa',
    pointSize = 2,
  } = opts;

  ctx.clearRect(0, 0, width, height);

  // ── Vertical midline (symmetry reference) ──
  ctx.globalAlpha = lineAlpha * 0.6;
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  const midX = (landmarks[L_ZYGOMATIC].x + landmarks[R_ZYGOMATIC].x) / 2;
  drawLine(ctx, midX * width, landmarks[FOREHEAD].y * height - 10, midX * width, landmarks[CHIN].y * height + 10);
  ctx.setLineDash([]);

  // ── Facial thirds horizontal lines ──
  ctx.globalAlpha = lineAlpha * 0.7;
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#a78bfa'; // purple tint for proportion lines
  const lx = landmarks[L_ZYGOMATIC].x * width - 15;
  const rx = landmarks[R_ZYGOMATIC].x * width + 15;

  // Hairline / forehead
  drawLine(ctx, lx, landmarks[FOREHEAD].y * height, rx, landmarks[FOREHEAD].y * height);
  // Nasion (brow line)
  drawLine(ctx, lx, landmarks[NASION].y * height, rx, landmarks[NASION].y * height);
  // Subnasale
  drawLine(ctx, lx, landmarks[SUBNASALE].y * height, rx, landmarks[SUBNASALE].y * height);
  // Chin
  drawLine(ctx, lx, landmarks[CHIN].y * height, rx, landmarks[CHIN].y * height);

  // ── Canthal tilt lines on each eye ──
  ctx.globalAlpha = lineAlpha * 0.9;
  ctx.strokeStyle = '#34d399'; // green for eye lines
  ctx.lineWidth = 1.5;

  // Left eye
  drawLine(
    ctx,
    landmarks[L_EYE_INNER].x * width,
    landmarks[L_EYE_INNER].y * height,
    landmarks[L_EYE_OUTER].x * width,
    landmarks[L_EYE_OUTER].y * height,
  );
  // Right eye
  drawLine(
    ctx,
    landmarks[R_EYE_INNER].x * width,
    landmarks[R_EYE_INNER].y * height,
    landmarks[R_EYE_OUTER].x * width,
    landmarks[R_EYE_OUTER].y * height,
  );

  // ── FWHR bounding box (subtle) ──
  ctx.globalAlpha = lineAlpha * 0.3;
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  const fwhrTop = Math.min(landmarks[L_EYE_TOP].y, landmarks[R_EYE_TOP].y) * height;
  const fwhrBottom = landmarks[NOSE_TIP].y * height;
  const fwhrLeft = landmarks[L_ZYGOMATIC].x * width;
  const fwhrRight = landmarks[R_ZYGOMATIC].x * width;
  ctx.strokeRect(fwhrLeft, fwhrTop, fwhrRight - fwhrLeft, fwhrBottom - fwhrTop);
  ctx.setLineDash([]);

  // ── Key measurement points ──
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = pointColor;
  const keyPoints = [
    FOREHEAD, NASION, SUBNASALE, CHIN,
    L_EYE_INNER, L_EYE_OUTER, R_EYE_INNER, R_EYE_OUTER,
    L_ZYGOMATIC, R_ZYGOMATIC,
    NOSE_TIP,
    // Jaw
    234, 454,
    // Mouth corners
    61, 291,
  ];
  for (const idx of keyPoints) {
    const pt = landmarks[idx];
    if (!pt) continue;
    ctx.beginPath();
    ctx.arc(pt.x * width, pt.y * height, pointSize, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

function drawLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
