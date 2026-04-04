/**
 * Minkowski Sum of two convex polygons.
 * Given convex polygons P and Q, computes P ⊕ Q = {p + q | p ∈ P, q ∈ Q}.
 * Result is a convex polygon with at most |P| + |Q| vertices.
 * Time: O(n + m) after sorting edges by angle.
 *
 * Algorithm:
 * 1. Find bottom-most vertices of each polygon
 * 2. Merge edge vectors sorted by polar angle
 * 3. Walk around both polygons simultaneously
 */

export interface Point {
  x: number;
  y: number;
}

function add(a: Point, b: Point): Point {
  return { x: a.x + b.x, y: a.y + b.y };
}

function sub(a: Point, b: Point): Point {
  return { x: a.x - b.x, y: a.y - b.y };
}

function cross2d(a: Point, b: Point): number {
  return a.x * b.y - a.y * b.x;
}

/** Polygon area using shoelace formula */
function polygonArea(pts: Point[]): number {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return Math.abs(area) / 2;
}

/** Reorder polygon to start at bottom-most (then left-most) vertex, CCW */
function normalizePolygon(pts: Point[]): Point[] {
  if (pts.length <= 1) return [...pts];
  let minIdx = 0;
  for (let i = 1; i < pts.length; i++) {
    if (
      pts[i].y < pts[minIdx].y ||
      (pts[i].y === pts[minIdx].y && pts[i].x < pts[minIdx].x)
    ) {
      minIdx = i;
    }
  }
  const result = [...pts.slice(minIdx), ...pts.slice(0, minIdx)];
  // Ensure CCW
  let area = 0;
  for (let i = 0; i < result.length; i++) {
    const j = (i + 1) % result.length;
    area += result[i].x * result[j].y - result[j].x * result[i].y;
  }
  if (area < 0) result.reverse();
  return result;
}

/**
 * Compute Minkowski Sum of two convex polygons P and Q.
 * Both polygons should be given in CCW order.
 */
export function minkowskiSum(P: Point[], Q: Point[]): Point[] {
  if (P.length === 0 || Q.length === 0) return [];
  if (P.length === 1) return Q.map((q) => add(P[0], q));
  if (Q.length === 1) return P.map((p) => add(p, Q[0]));

  const p = normalizePolygon(P);
  const q = normalizePolygon(Q);

  const np = p.length;
  const nq = q.length;

  // Compute edge vectors
  const edgesP: Point[] = p.map((pt, i) => sub(p[(i + 1) % np], pt));
  const edgesQ: Point[] = q.map((pt, i) => sub(q[(i + 1) % nq], pt));

  // Merge edges by polar angle
  const result: Point[] = [];
  result.push(add(p[0], q[0]));

  let i = 0;
  let j = 0;

  while (i < np || j < nq) {
    let edge: Point;
    const ep = i < np ? edgesP[i] : null;
    const eq = j < nq ? edgesQ[j] : null;

    if (ep === null) {
      edge = eq!;
      j++;
    } else if (eq === null) {
      edge = ep;
      i++;
    } else {
      const c = cross2d(ep, eq);
      if (c > 0) {
        edge = ep;
        i++;
      } else if (c < 0) {
        edge = eq;
        j++;
      } else {
        // Parallel edges: advance both
        edge = add(ep, eq);
        i++;
        j++;
      }
    }

    const last = result[result.length - 1];
    result.push(add(last, edge));
  }

  // Remove last point (equals first)
  result.pop();

  return result;
}

/** Compute area of Minkowski Sum of two convex polygons */
export function minkowskiSumArea(P: Point[], Q: Point[]): number {
  const sum = minkowskiSum(P, Q);
  return polygonArea(sum);
}
