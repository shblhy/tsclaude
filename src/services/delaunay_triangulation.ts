/**
 * Delaunay Triangulation using Bowyer-Watson incremental algorithm.
 * Time: O(n^2) average, O(n log n) with spatial indexing.
 * Property: No point lies inside the circumcircle of any triangle.
 */

export interface Point {
  x: number;
  y: number;
}

export interface Triangle {
  a: number; // index into points array
  b: number;
  c: number;
}

interface TriangleInternal {
  a: number;
  b: number;
  c: number;
  cx: number;  // circumcenter x
  cy: number;  // circumcenter y
  cr2: number; // circumradius squared
}

function circumcircle(pts: Point[], ai: number, bi: number, ci: number): TriangleInternal | null {
  const ax = pts[bi].x - pts[ai].x;
  const ay = pts[bi].y - pts[ai].y;
  const bx = pts[ci].x - pts[ai].x;
  const by = pts[ci].y - pts[ai].y;
  const D = 2 * (ax * by - ay * bx);
  if (Math.abs(D) < 1e-10) return null;

  const ux = (by * (ax * ax + ay * ay) - ay * (bx * bx + by * by)) / D;
  const uy = (ax * (bx * bx + by * by) - bx * (ax * ax + ay * ay)) / D;
  const cx = pts[ai].x + ux;
  const cy = pts[ai].y + uy;
  const cr2 = ux * ux + uy * uy;

  return { a: ai, b: bi, c: ci, cx, cy, cr2 };
}

function inCircumcircle(t: TriangleInternal, p: Point): boolean {
  const dx = p.x - t.cx;
  const dy = p.y - t.cy;
  return dx * dx + dy * dy < t.cr2 - 1e-10;
}

/**
 * Bowyer-Watson Delaunay Triangulation.
 * @param points Array of 2D points
 * @returns Array of triangles (as index triples)
 */
export function delaunayTriangulation(points: Point[]): Triangle[] {
  const n = points.length;
  if (n < 3) return [];

  // Create super-triangle that contains all points
  let minX = points[0].x, minY = points[0].y;
  let maxX = minX, maxY = minY;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  const dx = maxX - minX;
  const dy = maxY - minY;
  const deltaMax = Math.max(dx, dy) * 10 + 1;
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  // Super-triangle vertices appended after actual points
  const allPts: Point[] = [
    ...points,
    { x: midX - 20 * deltaMax, y: midY - deltaMax },
    { x: midX, y: midY + 20 * deltaMax },
    { x: midX + 20 * deltaMax, y: midY - deltaMax },
  ];

  const s0 = n, s1 = n + 1, s2 = n + 2;
  const superTri = circumcircle(allPts, s0, s1, s2);
  if (!superTri) return [];

  let triangles: TriangleInternal[] = [superTri];

  // Insert each point
  for (let i = 0; i < n; i++) {
    const p = allPts[i];
    const bad: TriangleInternal[] = [];
    const good: TriangleInternal[] = [];

    for (const t of triangles) {
      if (inCircumcircle(t, p)) {
        bad.push(t);
      } else {
        good.push(t);
      }
    }

    // Find boundary polygon of the "hole" (edges appearing exactly once)
    const edgeCount = new Map<string, number>();
    const edgeList: [number, number][] = [];

    for (const t of bad) {
      const tEdges: [number, number][] = [
        [t.a, t.b], [t.b, t.c], [t.c, t.a],
      ];
      for (const [u, v] of tEdges) {
        const key = u < v ? `${u},${v}` : `${v},${u}`;
        edgeCount.set(key, (edgeCount.get(key) ?? 0) + 1);
        edgeList.push([u, v]);
      }
    }

    const newTriangles: TriangleInternal[] = [...good];
    for (const [u, v] of edgeList) {
      const key = u < v ? `${u},${v}` : `${v},${u}`;
      if (edgeCount.get(key) === 1) {
        // Boundary edge: connect to new point
        const nt = circumcircle(allPts, u, v, i);
        if (nt) newTriangles.push(nt);
      }
    }

    triangles = newTriangles;
  }

  // Remove triangles that share a vertex with super-triangle
  const result: Triangle[] = triangles
    .filter((t) => t.a < n && t.b < n && t.c < n)
    .map((t) => ({ a: t.a, b: t.b, c: t.c }));

  return result;
}

/**
 * Verify Delaunay property: no point should be inside any triangle's circumcircle.
 */
export function isDelaunay(points: Point[], triangles: Triangle[]): boolean {
  // Rebuild with circumcircles
  const tris: TriangleInternal[] = [];
  for (const t of triangles) {
    const cc = circumcircle(points, t.a, t.b, t.c);
    if (cc) tris.push(cc);
  }

  for (const t of tris) {
    for (let i = 0; i < points.length; i++) {
      if (i === t.a || i === t.b || i === t.c) continue;
      if (inCircumcircle(t, points[i])) return false;
    }
  }
  return true;
}
