import type { RenderLandmark } from "@/lib/render/landmarks";

type Point = { x: number; y: number };
export type FaceFrame = {
  origin: Point;
  right: Point;
  down: Point;
  height: number;
  roll: number;
};

/** Pixel-space face axes: placement follows head roll rather than screen Y. */
export function complexionFaceFrame(points: RenderLandmark[], width: number, height: number): FaceFrame | null {
  const ids = [33, 263, 10, 152];
  if (!ids.every(id => points[id] && Number.isFinite(points[id].x) && Number.isFinite(points[id].y))) return null;
  const pixel = (id: number) => ({ x: points[id].x * width, y: points[id].y * height });
  const left = pixel(33), rightEye = pixel(263), top = pixel(10), chin = pixel(152);
  const span = Math.hypot(rightEye.x - left.x, rightEye.y - left.y);
  if (span < 1) return null;
  const right = { x: (rightEye.x - left.x) / span, y: (rightEye.y - left.y) / span };
  const down = { x: -right.y, y: right.x };
  return {
    origin: { x: (left.x + rightEye.x) / 2, y: (left.y + rightEye.y) / 2 },
    right, down, roll: Math.atan2(right.y, right.x),
    height: Math.max(1, (chin.x - top.x) * down.x + (chin.y - top.y) * down.y),
  };
}

export function cheekPlacement(points: Point[], frame: FaceFrame, kind: "blush" | "flush" | "bronzer") {
  const local = points.map(p => ({
    x: (p.x - frame.origin.x) * frame.right.x + (p.y - frame.origin.y) * frame.right.y,
    y: (p.x - frame.origin.x) * frame.down.x + (p.y - frame.origin.y) * frame.down.y,
  }));
  const minX = Math.min(...local.map(p => p.x)), maxX = Math.max(...local.map(p => p.x));
  const minY = Math.min(...local.map(p => p.y)), maxY = Math.max(...local.map(p => p.y));
  const side = (minX + maxX) < 0 ? -1 : 1;
  const width = Math.max(1, maxX - minX), height = Math.max(1, maxY - minY);
  const outer = side < 0 ? minX : maxX, inner = side < 0 ? maxX : minX;
  const x = inner + (outer - inner) * .56;
  // Move the deposit from the infraorbital band to the central cheek/zygoma.
  const drop = { blush: .03, flush: .045, bronzer: .055 }[kind];
  const y = minY + height * .55 + frame.height * drop;
  return {
    centerX: frame.origin.x + x * frame.right.x + y * frame.down.x,
    centerY: frame.origin.y + x * frame.right.y + y * frame.down.y,
    width, height,
    rotation: frame.roll + (side < 0 ? 1 : -1) * (kind === "bronzer" ? .38 : .34),
  };
}
