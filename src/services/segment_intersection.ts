export interface Point2D {
  x: number;
  y: number;
}

const EPS = 1e-9;

function cross2D(ax: number, ay: number, bx: number, by: number): number {
  return ax * by - ay * bx;
}

function sign(x: number): number {
  if (x > EPS) return 1;
  if (x < -EPS) return -1;
  return 0;
}

/**
 * Returns true if segment p1-p2 and segment p3-p4 intersect
 */
export function segmentsIntersect(p1: Point2D, p2: Point2D, p3: Point2D, p4: Point2D): boolean {
  const d1x = p2.x - p1.x;
  const d1y = p2.y - p1.y;
  const d2x = p4.x - p3.x;
  const d2y = p4.y - p3.y;

  const d = cross2D(d1x, d1y, d2x, d2y);

  const t1 = cross2D(p3.x - p1.x, p3.y - p1.y, d2x, d2y);
  const t2 = cross2D(p3.x - p1.x, p3.y - p1.y, d1x, d1y);

  if (Math.abs(d) < EPS) {
    // Parallel or collinear
    if (Math.abs(t1) > EPS) return false; // parallel but not collinear
    // Collinear: check overlap
    const proj = (p: Point2D) => d1x !== 0 ? (p.x - p1.x) / d1x : (p.y - p1.y) / d1y;
    if (Math.abs(d1x) < EPS && Math.abs(d1y) < EPS) return false;
    const t3 = proj(p3);
    const t4 = proj(p4);
    const lo = Math.min(t3, t4);
    const hi = Math.max(t3, t4);
    return hi >= -EPS && lo <= 1 + EPS;
  }

  const t = t1 / d;
  const s = t2 / d;

  return t >= -EPS && t <= 1 + EPS && s >= -EPS && s <= 1 + EPS;
}

/**
 * Returns the intersection point of two segments, or null if they don't intersect
 */
export function segmentIntersectionPoint(p1: Point2D, p2: Point2D, p3: Point2D, p4: Point2D): Point2D | null {
  if (!segmentsIntersect(p1, p2, p3, p4)) return null;

  const d1x = p2.x - p1.x;
  const d1y = p2.y - p1.y;
  const d2x = p4.x - p3.x;
  const d2y = p4.y - p3.y;

  const d = cross2D(d1x, d1y, d2x, d2y);
  if (Math.abs(d) < EPS) return null; // collinear, no single point

  const t = cross2D(p3.x - p1.x, p3.y - p1.y, d2x, d2y) / d;

  return {
    x: p1.x + t * d1x,
    y: p1.y + t * d1y,
  };
}
