import type { RenderLandmark } from "@/lib/render/landmarks";
import { complexionFaceFrame } from "@/lib/render/complexion/placement";

type Ellipse = [number, number, number, number];
export function beautyRegions(points: RenderLandmark[] | null | undefined, width: number, height: number) {
  if (!points) return null;
  const frame = complexionFaceFrame(points, width, height);
  if (!frame || !points[234] || !points[454]) return null;
  const project = (id: number) => {
    const p = points[id];
    return p && Number.isFinite(p.x) && Number.isFinite(p.y) ? {
      x: p.x * width * frame.right.x + p.y * height * frame.right.y,
      y: p.x * width * frame.down.x + p.y * height * frame.down.y,
    } : null;
  };
  const ellipse = (ids: number[], padX: number, padY: number): Ellipse | null => {
    const local = ids.map(project);
    if (local.some(p => !p)) return null;
    const xs = local.map(p => p!.x), ys = local.map(p => p!.y);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2;
    const y = (Math.min(...ys) + Math.max(...ys)) / 2;
    return [x * frame.right.x + y * frame.down.x, x * frame.right.y + y * frame.down.y,
      Math.max(1, (Math.max(...xs) - Math.min(...xs)) / 2 * padX),
      Math.max(frame.height * .012, (Math.max(...ys) - Math.min(...ys)) / 2 * padY)];
  };
  const face = ellipse([10, 152, 234, 454], 1.06, 1.02);
  const leftEye = ellipse([33, 133, 159, 145], 1.18, 1.5);
  const rightEye = ellipse([263, 362, 386, 374], 1.18, 1.5);
  const mouth = ellipse([61, 291, 0, 17, 13, 14], 1.15, 1.25);
  if (!face || !leftEye || !rightEye || !mouth) return null;
  return { face, leftEye, rightEye, mouth, rotation: [frame.right.x, frame.right.y] as const };
}
