/**
 * Minimum Enclosing Circle (Welzl's Algorithm)
 *
 * Finds the smallest circle enclosing a set of points.
 * Welzl's randomized algorithm runs in expected O(n) time.
 *
 * Reference: Welzl 1991 "Smallest enclosing disks"
 */

export interface Point {
  x: number;
  y: number;
}

export interface Circle {
  cx: number;
  cy: number;
  r: number;
}

const EPS = 1e-10;

/** Circumscribed circle of 3 points */
function circumcircle(a: Point, b: Point, c: Point): Circle {
  const ax = b.x - a.x,
    ay = b.y - a.y;
  const bx = c.x - a.x,
    by = c.y - a.y;
  const D = 2 * (ax * by - ay * bx);
  if (Math.abs(D) < EPS) {
    // Degenerate: collinear, return circle through two farthest points
    const d1 = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
    const d2 = (b.x - c.x) ** 2 + (b.y - c.y) ** 2;
    const d3 = (a.x - c.x) ** 2 + (a.y - c.y) ** 2;
    if (d1 >= d2 && d1 >= d3) return circleFrom2(a, b);
    if (d2 >= d1 && d2 >= d3) return circleFrom2(b, c);
    return circleFrom2(a, c);
  }
  const ux = (by * (ax * ax + ay * ay) - ay * (bx * bx + by * by)) / D;
  const uy = (ax * (bx * bx + by * by) - bx * (ax * ax + ay * ay)) / D;
  const cx = a.x + ux;
  const cy = a.y + uy;
  const r = Math.sqrt(ux * ux + uy * uy);
  return { cx, cy, r };
}

function circleFrom2(a: Point, b: Point): Circle {
  return {
    cx: (a.x + b.x) / 2,
    cy: (a.y + b.y) / 2,
    r: Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2) / 2,
  };
}

function inCircle(c: Circle, p: Point): boolean {
  return (p.x - c.cx) ** 2 + (p.y - c.cy) ** 2 <= (c.r + EPS) ** 2;
}

/** Welzl's recursive algorithm (with boundary set R) */
function welzlHelper(
  pts: Point[],
  idx: number,
  boundary: Point[]
): Circle {
  if (idx === 0 || boundary.length === 3) {
    if (boundary.length === 0) return { cx: 0, cy: 0, r: 0 };
    if (boundary.length === 1) return { cx: boundary[0].x, cy: boundary[0].y, r: 0 };
    if (boundary.length === 2) return circleFrom2(boundary[0], boundary[1]);
    return circumcircle(boundary[0], boundary[1], boundary[2]);
  }

  const p = pts[idx - 1];
  const d = welzlHelper(pts, idx - 1, boundary);

  if (inCircle(d, p)) return d;

  return welzlHelper(pts, idx - 1, [...boundary, p]);
}

/**
 * Welzl's randomized algorithm for minimum enclosing circle.
 * Expected O(n) time.
 */
export function welzlMinCircle(points: Point[]): Circle {
  // Shuffle for expected linear time
  const pts = [...points];
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  return welzlHelper(pts, pts.length, []);
}

/**
 * Iterative minimum enclosing circle (Welzl-based, deterministic order).
 * O(n) expected with random permutation.
 */
export function minEnclosingCircle(points: Point[]): Circle {
  if (points.length === 0) return { cx: 0, cy: 0, r: 0 };
  if (points.length === 1) return { cx: points[0].x, cy: points[0].y, r: 0 };

  // Shuffle
  const pts = [...points];
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }

  let circle = circleFrom2(pts[0], pts[1]);

  for (let i = 2; i < pts.length; i++) {
    if (!inCircle(circle, pts[i])) {
      circle = circleFrom2(pts[0], pts[i]);
      for (let j = 1; j < i; j++) {
        if (!inCircle(circle, pts[j])) {
          circle = circleFrom2(pts[j], pts[i]);
          for (let k = 0; k < j; k++) {
            if (!inCircle(circle, pts[k])) {
              circle = circumcircle(pts[k], pts[j], pts[i]);
            }
          }
        }
      }
    }
  }

  return circle;
}
