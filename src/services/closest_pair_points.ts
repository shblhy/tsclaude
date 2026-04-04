/**
 * Closest Pair of Points using divide and conquer.
 * Time: O(n log n). Finds the pair of points with minimum Euclidean distance.
 */

export interface Point {
  x: number;
  y: number;
}

export interface PairResult {
  dist: number;
  p1: Point;
  p2: Point;
}

function dist(a: Point, b: Point): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function bruteForce(pts: Point[], l: number, r: number): PairResult {
  let best: PairResult = { dist: Infinity, p1: pts[l], p2: pts[l] };
  for (let i = l; i < r; i++) {
    for (let j = i + 1; j <= r; j++) {
      const d = dist(pts[i], pts[j]);
      if (d < best.dist) {
        best = { dist: d, p1: pts[i], p2: pts[j] };
      }
    }
  }
  return best;
}

function stripClosest(strip: Point[], d: number): PairResult {
  let best: PairResult = { dist: d, p1: strip[0], p2: strip[0] };
  // Sort by y
  strip.sort((a, b) => a.y - b.y);
  for (let i = 0; i < strip.length; i++) {
    for (let j = i + 1; j < strip.length && strip[j].y - strip[i].y < best.dist; j++) {
      const dd = dist(strip[i], strip[j]);
      if (dd < best.dist) {
        best = { dist: dd, p1: strip[i], p2: strip[j] };
      }
    }
  }
  return best;
}

function closestRec(pts: Point[], l: number, r: number): PairResult {
  if (r - l <= 2) return bruteForce(pts, l, r);

  const mid = Math.floor((l + r) / 2);
  const midX = pts[mid].x;

  const left = closestRec(pts, l, mid);
  const right = closestRec(pts, mid + 1, r);
  let best = left.dist < right.dist ? left : right;

  // Build strip of points within best.dist of midline
  const strip: Point[] = [];
  for (let i = l; i <= r; i++) {
    if (Math.abs(pts[i].x - midX) < best.dist) {
      strip.push(pts[i]);
    }
  }

  const stripResult = stripClosest(strip, best.dist);
  if (stripResult.dist < best.dist) {
    best = stripResult;
  }

  return best;
}

/**
 * Find the closest pair of points using divide and conquer.
 * @param points Array of points
 * @returns Pair result with minimum distance
 */
export function closestPair(points: Point[]): PairResult {
  if (points.length < 2) {
    return { dist: Infinity, p1: points[0] ?? { x: 0, y: 0 }, p2: points[0] ?? { x: 0, y: 0 } };
  }
  // Sort by x
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  return closestRec(sorted, 0, sorted.length - 1);
}

/** Convenience: return just the distance */
export function closestPairDist(points: Point[]): number {
  return closestPair(points).dist;
}
