/**
 * 凸包算法（Graham Scan）
 * - 时间复杂度 O(n log n)
 * - 返回逆时针排列的凸包顶点
 */

export interface Point {
  x: number;
  y: number;
}

function cross(o: Point, a: Point, b: Point): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

export function convexHull(points: Point[]): Point[] {
  const n = points.length;
  if (n < 3) return [];

  // Andrew's monotone chain
  const pts = [...points].sort((a, b) => a.x !== b.x ? a.x - b.x : a.y - b.y);

  const lower: Point[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: Point[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  // 移除重复的端点
  lower.pop();
  upper.pop();
  return [...lower, ...upper];
}
