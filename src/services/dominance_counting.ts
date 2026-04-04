/**
 * 2D Dominance Counting and Pareto Front
 *
 * Point p dominates q (in maximization sense) if p.x >= q.x AND p.y >= q.y
 * with at least one strict inequality.
 *
 * Dominance counting: for each point, how many other points does it dominate?
 * Algorithm: Sort by x descending, use BIT (Fenwick tree) for y coordinates.
 * O(n log n) time.
 *
 * Pareto front (maxima): set of non-dominated points.
 */

interface Point2D {
  x: number;
  y: number;
}

/** Fenwick (BIT) tree for prefix maximum */
class BITMax {
  private tree: number[];
  private n: number;

  constructor(n: number) {
    this.n = n;
    this.tree = new Array(n + 1).fill(0);
  }

  update(i: number, val: number): void {
    for (; i <= this.n; i += i & -i) {
      this.tree[i] = Math.max(this.tree[i], val);
    }
  }

  query(i: number): number {
    let res = 0;
    for (; i > 0; i -= i & -i) res = Math.max(res, this.tree[i]);
    return res;
  }
}

/** Fenwick (BIT) tree for prefix sum */
class BITSum {
  private tree: number[];
  private n: number;

  constructor(n: number) {
    this.n = n;
    this.tree = new Array(n + 1).fill(0);
  }

  update(i: number, delta: number): void {
    for (; i <= this.n; i += i & -i) this.tree[i] += delta;
  }

  query(i: number): number {
    let res = 0;
    for (; i > 0; i -= i & -i) res += this.tree[i];
    return res;
  }
}

/**
 * Count dominance: for each point, count how many other points it dominates.
 * Point p dominates q iff p.x > q.x AND p.y > q.y (strict).
 *
 * @param points Array of 2D points
 * @returns Array of dominance counts (same order as input)
 */
export function countDominance2D(points: Point2D[]): number[] {
  const n = points.length;
  const result = new Array(n).fill(0);

  // Coordinate compress y values
  const sortedY = [...new Set(points.map((p) => p.y))].sort((a, b) => a - b);
  const yRank = new Map(sortedY.map((y, i) => [y, i + 1]));
  const maxY = sortedY.length;

  // Sort points by x descending, then y descending for ties
  const indexed = points.map((p, i) => ({ ...p, idx: i }));
  indexed.sort((a, b) => b.x - a.x || b.y - a.y);

  const bit = new BITSum(maxY);
  let i = 0;

  while (i < n) {
    // Process all points with same x together (two-pass: query then update)
    let j = i;
    while (j < n && indexed[j].x === indexed[i].x) j++;

    // Query phase: count how many already-inserted points have y < current y
    for (let k = i; k < j; k++) {
      const ry = yRank.get(indexed[k].y)!;
      // Points with strictly smaller y
      const cnt = ry > 1 ? bit.query(ry - 1) : 0;
      result[indexed[k].idx] = cnt;
    }

    // Update phase: insert current batch
    for (let k = i; k < j; k++) {
      const ry = yRank.get(indexed[k].y)!;
      bit.update(ry, 1);
    }

    i = j;
  }

  // Now result[i] = number of points with strictly smaller x AND strictly smaller y
  // But we processed x descending so "already inserted" = larger x
  // Need to fix: query counted points with larger x AND smaller y
  // That means current point is dominated BY those points... we want who we dominate
  // Let me redo: to count how many j where p_i.x > p_j.x AND p_i.y > p_j.y

  // Reset and do it correctly
  const result2 = new Array(n).fill(0);
  const bit2 = new BITSum(maxY);

  // Sort by x ascending
  indexed.sort((a, b) => a.x - b.x || a.y - b.y);

  i = 0;
  while (i < n) {
    let j = i;
    while (j < n && indexed[j].x === indexed[i].x) j++;

    // Query: for each point in this group, count inserted points with smaller y
    for (let k = i; k < j; k++) {
      const ry = yRank.get(indexed[k].y)!;
      const cnt = ry > 1 ? bit2.query(ry - 1) : 0;
      result2[indexed[k].idx] = cnt;
    }

    // Then insert them
    for (let k = i; k < j; k++) {
      const ry = yRank.get(indexed[k].y)!;
      bit2.update(ry, 1);
    }

    i = j;
  }

  // result2[i] = # points with strictly smaller x AND strictly smaller y
  // But we want: # points p_i dominates = # j where p_i.x > p_j.x AND p_i.y > p_j.y
  // That's what we computed: result2[i] = # of j inserted before i with y_j < y_i
  // Wait, we process ascending x, so "inserted" = smaller x. Query ry-1 = smaller y.
  // This gives # of j with x_j < x_i (same group excluded) AND y_j < y_i
  // But same-x points should not count. We query BEFORE inserting same-group, so correct!

  return result2;
}

/**
 * Compute the Pareto front (set of non-dominated points).
 * A point is on the Pareto front if no other point dominates it.
 * Dominance: p dominates q iff p.x >= q.x AND p.y >= q.y (not both equal).
 */
export function paretoFront(points: Point2D[]): Point2D[] {
  if (points.length === 0) return [];

  // Sort by x descending, then y descending
  const sorted = [...points].sort((a, b) => b.x - a.x || b.y - a.y);

  const front: Point2D[] = [];
  let maxY = -Infinity;

  for (const p of sorted) {
    if (p.y > maxY) {
      front.push(p);
      maxY = p.y;
    } else if (p.y === maxY && front[front.length - 1].x === p.x) {
      // Same x and same y as last added: duplicate
      // Skip (same point can't be on Pareto front twice unless all equal)
    }
  }

  // Remove duplicates (all equal points = only one on Pareto front)
  const unique: Point2D[] = [];
  for (const p of front) {
    const dominated = front.some(
      (q) => q !== p && q.x >= p.x && q.y >= p.y && (q.x > p.x || q.y > p.y)
    );
    if (!dominated) unique.push(p);
  }

  return unique;
}

/**
 * Skyline query: returns all maximal (non-dominated) points.
 * Same as Pareto front for 2D maximization.
 */
export function skylineQuery(points: Point2D[]): Point2D[] {
  return paretoFront(points);
}
