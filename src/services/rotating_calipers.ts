/**
 * Rotating Calipers algorithm for convex hull diameter and minimum width.
 * Time: O(n log n) for convex hull + O(n) for calipers.
 * Finds maximum distance between any two points (diameter) and minimum width.
 */

export interface Point {
  x: number;
  y: number;
}

export interface CalipersResult {
  maxDist: number;
  p1: Point;
  p2: Point;
}

function cross(o: Point, a: Point, b: Point): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

function dist2(a: Point, b: Point): number {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
}

/** Compute convex hull (Andrew's monotone chain), CCW order */
function convexHull(points: Point[]): Point[] {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const n = pts.length;
  if (n < 2) return pts;

  const lower: Point[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: Point[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

/**
 * Rotating calipers on a convex hull.
 * Returns max diameter (farthest pair distance).
 */
export function rotatingCalipers(points: Point[]): CalipersResult {
  const hull = convexHull(points);
  const n = hull.length;
  if (n === 0) return { maxDist: 0, p1: points[0], p2: points[0] };
  if (n === 1) return { maxDist: 0, p1: hull[0], p2: hull[0] };
  if (n === 2) {
    const d = Math.sqrt(dist2(hull[0], hull[1]));
    return { maxDist: d, p1: hull[0], p2: hull[1] };
  }

  let maxDist = 0;
  let p1 = hull[0];
  let p2 = hull[1];
  let j = 1;

  for (let i = 0; i < n; i++) {
    // Check current pair
    let d = Math.sqrt(dist2(hull[i], hull[j]));
    if (d > maxDist) {
      maxDist = d;
      p1 = hull[i];
      p2 = hull[j];
    }

    // Advance j while the next position is farther
    while (dist2(hull[i], hull[(j + 1) % n]) > dist2(hull[i], hull[j])) {
      j = (j + 1) % n;
      d = Math.sqrt(dist2(hull[i], hull[j]));
      if (d > maxDist) {
        maxDist = d;
        p1 = hull[i];
        p2 = hull[j];
      }
    }
  }

  return { maxDist, p1, p2 };
}

/** Compute maximum diameter of a point set */
export function maxDiameter(points: Point[]): number {
  if (points.length <= 1) return 0;
  return rotatingCalipers(points).maxDist;
}

/** Compute minimum width of convex hull using rotating calipers */
export function minWidthConvexHull(points: Point[]): number {
  const hull = convexHull(points);
  const n = hull.length;
  if (n < 3) return 0;

  let minWidth = Infinity;
  let j = 1;

  for (let i = 0; i < n; i++) {
    const a = hull[i];
    const b = hull[(i + 1) % n];
    const edgeLen = Math.sqrt(dist2(a, b));
    if (edgeLen === 0) continue;

    const edgeDx = b.x - a.x;
    const edgeDy = b.y - a.y;

    // Advance j to find the farthest point from this edge
    while (true) {
      const next = (j + 1) % n;
      const c = hull[j];
      const d2 = hull[next];
      // Height of next vs current above edge
      const hCurr = Math.abs((c.x - a.x) * edgeDy - (c.y - a.y) * edgeDx);
      const hNext = Math.abs((d2.x - a.x) * edgeDy - (d2.y - a.y) * edgeDx);
      if (hNext > hCurr) {
        j = next;
      } else {
        break;
      }
    }

    // Distance from hull[j] to edge (a,b)
    const c = hull[j];
    const width = Math.abs((c.x - a.x) * edgeDy - (c.y - a.y) * edgeDx) / edgeLen;
    if (width < minWidth) minWidth = width;
  }

  return minWidth === Infinity ? 0 : minWidth;
}
