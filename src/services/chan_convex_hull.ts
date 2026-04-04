/**
 * Chan's Algorithm for convex hull: O(n log h) optimal output-sensitive.
 * Combines Graham scan on subgroups with Jarvis march outer loop.
 * h = size of convex hull, n = total points.
 */

export interface Point {
  x: number;
  y: number;
}

export function chanConvexHull(points: Point[]): Point[] {
  const n = points.length;
  if (n <= 1) return [...points];
  if (n === 2) {
    const [a, b] = points;
    return a.x === b.x && a.y === b.y ? [a] : [a, b];
  }

  // Try m = 2^(2^t) for t = 1, 2, ... until hull found
  for (let t = 1; t <= 30; t++) {
    const m = Math.min(Math.pow(2, Math.pow(2, t)), n);
    const hull = chanAttempt(points, Math.ceil(m));
    if (hull !== null) return hull;
  }
  return [...points];
}

function chanAttempt(points: Point[], m: number): Point[] | null {
  const n = points.length;
  
  // Partition into ceil(n/m) groups of size m
  const groups: Point[][] = [];
  for (let i = 0; i < n; i += m) {
    groups.push(points.slice(i, i + m));
  }

  // Compute Graham scan hull for each group
  const groupHulls = groups.map((g) => grahamScan(g));

  // Jarvis march using group hulls
  // Start from bottom-most point
  let start = points[0];
  for (const p of points) {
    if (p.y < start.y || (p.y === start.y && p.x < start.x)) start = p;
  }

  const hull: Point[] = [start];
  
  for (let i = 0; i < m; i++) {
    const prev = hull[hull.length - 1];
    
    // Find next point using tangent queries on each group hull
    let next = groupHulls[0][0];
    for (const gh of groupHulls) {
      const candidate = mostCounterClockwise(prev, next, gh);
      if (candidate !== null) next = candidate;
    }

    if (next === start || (next.x === start.x && next.y === start.y)) {
      return hull;
    }
    hull.push(next);
  }
  
  return null; // m too small
}

function mostCounterClockwise(pivot: Point, current: Point, candidates: Point[]): Point {
  let result = current;
  for (const c of candidates) {
    const cross = crossProduct(pivot, result, c);
    if (cross < 0 || (cross === 0 && dist2(pivot, c) > dist2(pivot, result))) {
      result = c;
    }
  }
  return result;
}

function crossProduct(O: Point, A: Point, B: Point): number {
  return (A.x - O.x) * (B.y - O.y) - (A.y - O.y) * (B.x - O.x);
}

function dist2(a: Point, b: Point): number {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
}

/** Graham scan convex hull for a small group. */
function grahamScan(pts: Point[]): Point[] {
  if (pts.length <= 1) return [...pts];
  
  // Find bottom-most point
  let pivot = pts[0];
  for (const p of pts) {
    if (p.y < pivot.y || (p.y === pivot.y && p.x < pivot.x)) pivot = p;
  }

  // Sort by polar angle
  const sorted = pts
    .filter((p) => !(p.x === pivot.x && p.y === pivot.y))
    .sort((a, b) => {
      const cross = crossProduct(pivot, a, b);
      if (Math.abs(cross) > 1e-12) return -cross;
      return dist2(pivot, a) - dist2(pivot, b);
    });

  // Remove collinear points except farthest
  const unique: Point[] = [pivot];
  for (let i = 0; i < sorted.length; i++) {
    while (
      i < sorted.length - 1 &&
      Math.abs(crossProduct(pivot, sorted[i], sorted[i + 1])) < 1e-12
    ) i++;
    unique.push(sorted[i]);
  }

  if (unique.length < 3) return unique;

  const stack: Point[] = [unique[0], unique[1]];
  for (let i = 2; i < unique.length; i++) {
    while (stack.length >= 2 && crossProduct(stack[stack.length - 2], stack[stack.length - 1], unique[i]) <= 0) {
      stack.pop();
    }
    stack.push(unique[i]);
  }
  return stack;
}
