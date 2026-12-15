/** Original paths 02, 04 and 06 retained along three visible slip surfaces in task-01-consolidation.png.
 * Coordinates are percentages of the unaltered 1448 x 1086 image. */
export type BrushPoint = { x: number; y: number };
export const brushPaths: readonly (readonly BrushPoint[])[] = [
  [{ x: 37, y: 28 }, { x: 35, y: 46 }, { x: 32, y: 66 }, { x: 30, y: 82 }],
  [{ x: 57, y: 22 }, { x: 57, y: 42 }, { x: 57, y: 63 }, { x: 57, y: 84 }],
  [{ x: 83, y: 24 }, { x: 85, y: 41 }, { x: 86, y: 60 }, { x: 88, y: 79 }],
];
export const brushPathNumbers = ['02', '04', '06'] as const;
function at(points: readonly BrushPoint[], position: number): BrushPoint {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  const total = lengths.reduce((a, b) => a + b, 0);
  let remaining = position * total;
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const t = remaining / lengths[i];
      return { x: points[i].x + (points[i + 1].x - points[i].x) * t, y: points[i].y + (points[i + 1].y - points[i].y) * t };
    }
    remaining -= lengths[i];
  }
  return points[points.length - 1];
}
export const brushSegments = brushPaths.flatMap((path, pathIndex) => Array.from({ length: 8 }, (_, i) => ({
  id: pathIndex * 8 + i, pathIndex, from: at(path, i / 8), to: at(path, (i + 1) / 8), center: at(path, (i + .5) / 8),
})));
export const BRUSH_STEPS = brushSegments.length;
export function completedBrushPaths(covered: readonly number[]) {
  const ids = new Set(covered);
  return new Set(brushPaths.flatMap((_, index) => brushSegments.filter(s => s.pathIndex === index).every(s => ids.has(s.id)) ? [index] : []));
}
export const svgPoint = (p: BrushPoint) => `${p.x * 14.48},${p.y * 10.86}`;
export function segmentsNear(point: BrushPoint) {
  return brushSegments.filter(segment => {
    const a = segment.from, b = segment.to, dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(point.x - (a.x + dx * t), point.y - (a.y + dy * t)) <= 3.8;
  }).map(segment => segment.id);
}
