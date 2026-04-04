/**
 * Half-plane intersection using Sutherland-Hodgman algorithm
 * A half-plane is defined by: ax + by + c <= 0
 */

export interface HalfPlane {
  a: number;
  b: number;
  c: number;
}

export interface Point {
  x: number;
  y: number;
}

const EPS = 1e-9;

function eval_(plane: HalfPlane, p: Point): number {
  return plane.a * p.x + plane.b * p.y + plane.c;
}

function lineIntersect(p1: Point, p2: Point, plane: HalfPlane): Point {
  // Find intersection of segment p1->p2 with the boundary ax+by+c=0
  const d1 = eval_(plane, p1);
  const d2 = eval_(plane, p2);
  const t = d1 / (d1 - d2);
  return {
    x: p1.x + t * (p2.x - p1.x),
    y: p1.y + t * (p2.y - p1.y),
  };
}

/**
 * Sutherland-Hodgman algorithm for half-plane intersection
 * Returns the polygon vertices of the intersection, or null if empty
 */
export function halfPlaneIntersection(planes: HalfPlane[]): Point[] | null {
  // Start with a large bounding box
  const BIG = 1e9;
  let polygon: Point[] = [
    { x: -BIG, y: -BIG },
    { x: BIG, y: -BIG },
    { x: BIG, y: BIG },
    { x: -BIG, y: BIG },
  ];

  for (const plane of planes) {
    if (polygon.length === 0) return null;

    const next: Point[] = [];
    const n = polygon.length;

    for (let i = 0; i < n; i++) {
      const cur = polygon[i];
      const nxt = polygon[(i + 1) % n];
      const dCur = eval_(plane, cur);
      const dNxt = eval_(plane, nxt);

      // cur is inside (on the correct side)
      if (dCur <= EPS) {
        next.push(cur);
      }

      // Edge crosses boundary
      if ((dCur > EPS && dNxt < -EPS) || (dCur < -EPS && dNxt > EPS)) {
        next.push(lineIntersect(cur, nxt, plane));
      }
    }

    polygon = next;
  }

  if (polygon.length === 0) return null;
  return polygon;
}
