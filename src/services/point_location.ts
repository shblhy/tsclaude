/**
 * Point location algorithms: point-in-polygon test (ray casting and winding number).
 * Time: O(n) for arbitrary polygon, O(log n) for convex polygon.
 *
 * Ray casting: cast a ray from the point and count edge crossings.
 * Winding number: count how many times the polygon winds around the point.
 */

export interface Point {
  x: number;
  y: number;
}

/**
 * Check if point p lies on segment (a, b).
 */
export function pointOnSegment(p: Point, a: Point, b: Point): boolean {
  const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  if (Math.abs(cross) > 1e-10) return false;
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);
  return p.x >= minX - 1e-10 && p.x <= maxX + 1e-10 &&
         p.y >= minY - 1e-10 && p.y <= maxY + 1e-10;
}

/**
 * Point-in-polygon using winding number method.
 * More robust than ray casting for edge cases.
 * @returns true if p is inside or on the boundary of polygon
 */
export function pointInPolygon(p: Point, polygon: Point[]): boolean {
  const n = polygon.length;
  if (n < 3) return false;

  // Check boundary first
  for (let i = 0; i < n; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % n];
    if (pointOnSegment(p, a, b)) return true;
  }

  // Winding number test
  let winding = 0;
  for (let i = 0; i < n; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % n];

    if (a.y <= p.y) {
      if (b.y > p.y) {
        // Upward crossing
        const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
        if (cross > 0) winding++;
      }
    } else {
      if (b.y <= p.y) {
        // Downward crossing
        const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
        if (cross < 0) winding--;
      }
    }
  }

  return winding !== 0;
}

/**
 * Point-in-convex-polygon using binary search. O(log n).
 * Polygon must be given in CCW order.
 */
export function pointInConvexPolygon(p: Point, polygon: Point[]): boolean {
  const n = polygon.length;
  if (n < 3) return false;

  const o = polygon[0];

  // Check if p is in the same half-plane as the polygon's first vertex
  const cross = (polygon[1].x - o.x) * (p.y - o.y) - (polygon[1].y - o.y) * (p.x - o.x);
  if (cross < 0) return false;

  const crossN = (polygon[n - 1].x - o.x) * (p.y - o.y) -
                 (polygon[n - 1].y - o.y) * (p.x - o.x);
  if (crossN > 0) return false;

  // Binary search for the sector containing p
  let lo = 1, hi = n - 1;
  while (lo + 1 < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const c = (polygon[mid].x - o.x) * (p.y - o.y) -
              (polygon[mid].y - o.y) * (p.x - o.x);
    if (c >= 0) lo = mid;
    else hi = mid;
  }

  // Check if p is inside triangle (o, polygon[lo], polygon[hi])
  const c = (polygon[hi].x - polygon[lo].x) * (p.y - polygon[lo].y) -
            (polygon[hi].y - polygon[lo].y) * (p.x - polygon[lo].x);
  return c >= 0;
}

/**
 * Ray casting method (simpler alternative to winding number).
 * Count how many times a ray from p to +∞ along x-axis crosses polygon edges.
 */
export function pointInPolygonRayCasting(p: Point, polygon: Point[]): boolean {
  const n = polygon.length;
  let inside = false;

  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;

    const intersect =
      yi > p.y !== yj > p.y &&
      p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi;

    if (intersect) inside = !inside;
  }

  return inside;
}
