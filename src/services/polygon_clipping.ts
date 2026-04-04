/**
 * Sutherland-Hodgman polygon clipping algorithm.
 * Clips a subject polygon against a convex clip polygon.
 * Time: O(n * m) where n = subject vertices, m = clip edges.
 *
 * Algorithm: For each edge of the clip polygon, clip the subject polygon
 * keeping only the parts inside the half-plane defined by the clip edge.
 */

export interface Point {
  x: number;
  y: number;
}

/** Compute line intersection between segment (p1,p2) and (p3,p4) */
function intersect(p1: Point, p2: Point, p3: Point, p4: Point): Point {
  const x1 = p1.x, y1 = p1.y;
  const x2 = p2.x, y2 = p2.y;
  const x3 = p3.x, y3 = p3.y;
  const x4 = p4.x, y4 = p4.y;

  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(denom) < 1e-10) return p2; // parallel

  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
  return {
    x: x1 + t * (x2 - x1),
    y: y1 + t * (y2 - y1),
  };
}

/** Check if point p is inside (left of) the directed edge from a to b */
function inside(p: Point, a: Point, b: Point): boolean {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) >= 0;
}

/**
 * Sutherland-Hodgman polygon clipping.
 * @param subject Subject polygon (CCW or CW)
 * @param clip Convex clip polygon (CCW)
 * @returns Clipped polygon vertices
 */
export function sutherlandHodgman(subject: Point[], clip: Point[]): Point[] {
  if (subject.length === 0 || clip.length < 3) return [];

  let output = [...subject];

  const m = clip.length;
  for (let i = 0; i < m && output.length > 0; i++) {
    const a = clip[i];
    const b = clip[(i + 1) % m];
    const input = output;
    output = [];

    for (let j = 0; j < input.length; j++) {
      const current = input[j];
      const prev = input[(j + input.length - 1) % input.length];

      const currInside = inside(current, a, b);
      const prevInside = inside(prev, a, b);

      if (currInside) {
        if (!prevInside) {
          // prev outside, current inside: add intersection then current
          output.push(intersect(prev, current, a, b));
        }
        output.push(current);
      } else if (prevInside) {
        // prev inside, current outside: add intersection only
        output.push(intersect(prev, current, a, b));
      }
      // Both outside: add nothing
    }
  }

  return output;
}

/** Compute signed polygon area using shoelace formula */
export function polygonArea(pts: Point[]): number {
  const n = pts.length;
  if (n < 3) return 0;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return Math.abs(area) / 2;
}
