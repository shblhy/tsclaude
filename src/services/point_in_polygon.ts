export interface Point2D {
  x: number;
  y: number;
}

const EPS = 1e-9;

export function pointOnSegment(p: Point2D, a: Point2D, b: Point2D): boolean {
  const cross = (p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x);
  if (Math.abs(cross) > EPS) return false;
  return (
    Math.min(a.x, b.x) - EPS <= p.x &&
    p.x <= Math.max(a.x, b.x) + EPS &&
    Math.min(a.y, b.y) - EPS <= p.y &&
    p.y <= Math.max(a.y, b.y) + EPS
  );
}

/**
 * Ray casting algorithm for point-in-polygon
 * Returns 'inside', 'outside', or 'boundary'
 */
export function pointInPolygon(p: Point2D, polygon: Point2D[]): 'inside' | 'outside' | 'boundary' {
  const n = polygon.length;

  // Check boundary
  for (let i = 0; i < n; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % n];
    if (pointOnSegment(p, a, b)) return 'boundary';
  }

  // Ray casting: shoot ray to the right
  let crossings = 0;
  for (let i = 0; i < n; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % n];

    if ((a.y <= p.y && b.y > p.y) || (b.y <= p.y && a.y > p.y)) {
      // Compute x of intersection
      const t = (p.y - a.y) / (b.y - a.y);
      const ix = a.x + t * (b.x - a.x);
      if (ix > p.x) {
        crossings++;
      }
    }
  }

  return crossings % 2 === 1 ? 'inside' : 'outside';
}
