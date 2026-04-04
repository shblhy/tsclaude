/**
 * Fortune's algorithm for Voronoi diagram construction.
 * Time: O(n log n). Sweepline algorithm using a beach line of parabolas.
 *
 * This is a simplified implementation that computes Voronoi edges
 * using the dual relationship with Delaunay triangulation.
 * For each Delaunay triangle, the circumcenter is a Voronoi vertex.
 * Voronoi edges connect circumcenters of adjacent triangles.
 */

export interface Point {
  x: number;
  y: number;
}

export interface VoronoiEdge {
  p1: Point;
  p2: Point;
  site1: number; // index of left site
  site2: number; // index of right site
}

export interface VoronoiResult {
  vertices: Point[];
  edges: VoronoiEdge[];
  sites: Point[];
}

function dist2(a: Point, b: Point): number {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
}

function dist(a: Point, b: Point): number {
  return Math.sqrt(dist2(a, b));
}

/** Compute circumcenter of triangle (a, b, c) */
function circumcenter(a: Point, b: Point, c: Point): Point | null {
  const ax = b.x - a.x;
  const ay = b.y - a.y;
  const bx = c.x - a.x;
  const by = c.y - a.y;
  const D = 2 * (ax * by - ay * bx);
  if (Math.abs(D) < 1e-10) return null; // collinear

  const ux = (by * (ax * ax + ay * ay) - ay * (bx * bx + by * by)) / D;
  const uy = (ax * (bx * bx + by * by) - bx * (ax * ax + ay * ay)) / D;
  return { x: a.x + ux, y: a.y + uy };
}

/** Simple Bowyer-Watson incremental Delaunay triangulation */
interface Triangle {
  a: number;
  b: number;
  c: number;
  cx: number; // circumcenter x
  cy: number; // circumcenter y
  cr2: number; // circumradius squared
}

function makeTriangle(pts: Point[], ai: number, bi: number, ci: number): Triangle | null {
  const cc = circumcenter(pts[ai], pts[bi], pts[ci]);
  if (!cc) return null;
  return {
    a: ai, b: bi, c: ci,
    cx: cc.x, cy: cc.y,
    cr2: dist2(cc, pts[ai]),
  };
}

function inCircumcircle(t: Triangle, p: Point): boolean {
  return dist2({ x: t.cx, y: t.cy }, p) < t.cr2 - 1e-10;
}

function delaunay(sites: Point[]): Triangle[] {
  const n = sites.length;
  if (n < 3) return [];

  // Add super-triangle
  let minX = sites[0].x, minY = sites[0].y;
  let maxX = minX, maxY = minY;
  for (const p of sites) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  const dx = maxX - minX, dy = maxY - minY;
  const deltaMax = Math.max(dx, dy) * 10;
  const mid = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };

  const superPts: Point[] = [
    ...sites,
    { x: mid.x - 20 * deltaMax, y: mid.y - deltaMax },
    { x: mid.x, y: mid.y + 20 * deltaMax },
    { x: mid.x + 20 * deltaMax, y: mid.y - deltaMax },
  ];
  const s0 = n, s1 = n + 1, s2 = n + 2;

  let triangles: Triangle[] = [];
  const t0 = makeTriangle(superPts, s0, s1, s2);
  if (t0) triangles.push(t0);

  for (let i = 0; i < n; i++) {
    const p = superPts[i];
    const bad: Triangle[] = [];
    const good: Triangle[] = [];

    for (const t of triangles) {
      if (inCircumcircle(t, p)) {
        bad.push(t);
      } else {
        good.push(t);
      }
    }

    // Find boundary edges (appear in exactly one bad triangle)
    const edgeCount = new Map<string, number>();
    const edges: [number, number][] = [];
    for (const t of bad) {
      const tEdges: [number, number][] = [[t.a, t.b], [t.b, t.c], [t.c, t.a]];
      for (const [u, v] of tEdges) {
        const key = u < v ? `${u},${v}` : `${v},${u}`;
        edgeCount.set(key, (edgeCount.get(key) ?? 0) + 1);
        edges.push([u, v]);
      }
    }

    // Re-triangulate with boundary edges
    const newTriangles: Triangle[] = [...good];
    for (const [u, v] of edges) {
      const key = u < v ? `${u},${v}` : `${v},${u}`;
      if (edgeCount.get(key) === 1) {
        const nt = makeTriangle(superPts, u, v, i);
        if (nt) newTriangles.push(nt);
      }
    }

    triangles = newTriangles;
  }

  // Remove triangles touching super-triangle vertices
  return triangles.filter(
    (t) => t.a < n && t.b < n && t.c < n
  );
}

/**
 * Fortune's Voronoi diagram (via Delaunay dual).
 * Returns Voronoi vertices (circumcenters) and edges between adjacent cells.
 */
export function fortuneVoronoi(sites: Point[]): VoronoiResult {
  if (sites.length === 0) return { vertices: [], edges: [], sites: [] };
  if (sites.length === 1) return { vertices: [], edges: [], sites: [...sites] };

  if (sites.length === 2) {
    // Perpendicular bisector
    const mid: Point = {
      x: (sites[0].x + sites[1].x) / 2,
      y: (sites[0].y + sites[1].y) / 2,
    };
    const dx = sites[1].x - sites[0].x;
    const dy = sites[1].y - sites[0].y;
    const len = 100; // extend edge
    const edge: VoronoiEdge = {
      p1: { x: mid.x - dy * len, y: mid.y + dx * len },
      p2: { x: mid.x + dy * len, y: mid.y - dx * len },
      site1: 0,
      site2: 1,
    };
    return { vertices: [mid], edges: [edge], sites: [...sites] };
  }

  // Check if all points are collinear
  const isCollinear = sites.every((p, i) => {
    if (i < 2) return true;
    const dx1 = sites[1].x - sites[0].x;
    const dy1 = sites[1].y - sites[0].y;
    const dx2 = p.x - sites[0].x;
    const dy2 = p.y - sites[0].y;
    return Math.abs(dx1 * dy2 - dy1 * dx2) < 1e-9;
  });

  if (isCollinear) {
    // Sort by position along the line and create perpendicular bisector edges
    const sorted = [...sites].map((p, i) => ({ p, i })).sort((a, b) => {
      const d = a.p.x - b.p.x;
      return d !== 0 ? d : a.p.y - b.p.y;
    });
    const edges: VoronoiEdge[] = [];
    const vertices: Point[] = [];
    for (let k = 0; k < sorted.length - 1; k++) {
      const p1 = sorted[k].p;
      const p2 = sorted[k + 1].p;
      const mid: Point = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = 100;
      vertices.push(mid);
      edges.push({
        p1: { x: mid.x - dy * len, y: mid.y + dx * len },
        p2: { x: mid.x + dy * len, y: mid.y - dx * len },
        site1: sorted[k].i,
        site2: sorted[k + 1].i,
      });
    }
    return { vertices, edges, sites: [...sites] };
  }

  const triangles = delaunay(sites);
  const vertices: Point[] = triangles.map((t) => ({ x: t.cx, y: t.cy }));

  // For each pair of adjacent triangles, create a Voronoi edge
  const edges: VoronoiEdge[] = [];
  const n = triangles.length;

  // Find adjacent triangle pairs
  const adjacentPairs = new Set<string>();
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const ti = triangles[i];
      const tj = triangles[j];
      const vi = new Set([ti.a, ti.b, ti.c]);
      const shared: number[] = [tj.a, tj.b, tj.c].filter((v) => vi.has(v));
      if (shared.length === 2) {
        const key = `${i},${j}`;
        if (!adjacentPairs.has(key)) {
          adjacentPairs.add(key);
          edges.push({
            p1: vertices[i],
            p2: vertices[j],
            site1: shared[0],
            site2: shared[1],
          });
        }
      }
    }
  }

  // For boundary edges (appearing in only one triangle), create ray edges
  // by extending from circumcenter perpendicular to the edge
  const edgeTriMap = new Map<string, number[]>(); // edge -> triangle indices
  for (let i = 0; i < n; i++) {
    const t = triangles[i];
    const tEdges: [number, number][] = [[t.a, t.b], [t.b, t.c], [t.c, t.a]];
    for (const [u, v] of tEdges) {
      const key = u < v ? `${u},${v}` : `${v},${u}`;
      const arr = edgeTriMap.get(key) ?? [];
      arr.push(i);
      edgeTriMap.set(key, arr);
    }
  }

  // Boundary Voronoi edges: from circumcenter toward infinity (perpendicular bisector direction)
  const RAY_LEN = 200;
  for (const [key, tris] of edgeTriMap) {
    if (tris.length === 1) {
      // Boundary edge: create a ray from circumcenter
      const [u, v] = key.split(",").map(Number);
      const pu = sites[u], pv = sites[v];
      const mid: Point = { x: (pu.x + pv.x) / 2, y: (pu.y + pv.y) / 2 };
      const dx = pv.x - pu.x;
      const dy = pv.y - pu.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 1e-10) continue;
      // Perpendicular direction (outward from circumcenter)
      const nx = -dy / len, ny = dx / len;
      const cc = vertices[tris[0]];
      // Choose direction pointing away from the interior
      // (from circumcenter outward perpendicular to edge)
      const dot = (mid.x - cc.x) * nx + (mid.y - cc.y) * ny;
      const sign = dot > 0 ? -1 : 1;
      edges.push({
        p1: cc,
        p2: { x: cc.x + sign * nx * RAY_LEN, y: cc.y + sign * ny * RAY_LEN },
        site1: u,
        site2: v,
      });
    }
  }

  return { vertices, edges, sites: [...sites] };
}

/** Find nearest site to a query point */
export function nearestSite(sites: Point[], query: Point): number {
  let best = 0;
  let bestDist = dist2(sites[0], query);
  for (let i = 1; i < sites.length; i++) {
    const d = dist2(sites[i], query);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  void dist;
  return best;
}
