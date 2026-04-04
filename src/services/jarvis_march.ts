/**
 * Jarvis March (Gift Wrapping) algorithm for convex hull.
 * Time: O(n*h) where h is the number of hull points.
 * Simple but optimal for small h; each step picks the most counter-clockwise point.
 */

export interface Point {
  x: number;
  y: number;
}

function orientation(p: Point, q: Point, r: Point): number {
  return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
}

function dist2(a: Point, b: Point): number {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
}

/**
 * Compute convex hull using Jarvis March (Gift Wrapping).
 * Returns hull points in counter-clockwise order.
 */
export function jarvisMarch(points: Point[]): Point[] {
  const n = points.length;
  if (n <= 2) return [...points];

  // Find the leftmost (then bottom-most) point
  let startIdx = 0;
  for (let i = 1; i < n; i++) {
    if (
      points[i].x < points[startIdx].x ||
      (points[i].x === points[startIdx].x && points[i].y < points[startIdx].y)
    ) {
      startIdx = i;
    }
  }

  const hull: Point[] = [];
  let current = startIdx;

  do {
    hull.push(points[current]);
    let next = (current + 1) % n;

    for (let i = 0; i < n; i++) {
      if (i === current) continue;
      const o = orientation(points[current], points[next], points[i]);
      if (o > 0) {
        // More counter-clockwise
        next = i;
      } else if (o === 0) {
        // Collinear: pick the farther point
        if (dist2(points[current], points[i]) > dist2(points[current], points[next])) {
          next = i;
        }
      }
    }

    current = next;
  } while (current !== startIdx);

  return hull;
}
