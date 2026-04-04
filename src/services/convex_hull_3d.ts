/**
 * ConvexHull3D - Incremental 3D convex hull algorithm.
 * Returns faces as triplets of point indices.
 * Time: O(n^2) incremental, practical for moderate n.
 */

export type Vec3 = [number, number, number];

function sub(a: Vec3, b: Vec3): Vec3 { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
}
function dot(a: Vec3, b: Vec3): number { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }

/** Signed volume * 6 of tetrahedron (p0,p1,p2,p3) - positive if counter-clockwise from p0 */
function orient(pts: Vec3[], a: number, b: number, c: number, d: number): number {
  const ab = sub(pts[b], pts[a]);
  const ac = sub(pts[c], pts[a]);
  const ad = sub(pts[d], pts[a]);
  return dot(cross(ab, ac), ad);
}

/** Incremental 3D convex hull; returns array of faces [i,j,k] */
export function convexHull3D(pts: Vec3[]): [number, number, number][] {
  const n = pts.length;
  if (n < 4) return [];

  // Find initial non-degenerate tetrahedron
  let a = 0, b = -1, c = -1, d = -1;
  for (let i = 1; i < n && b === -1; i++) {
    const diff = sub(pts[i], pts[a]);
    if (diff[0] !== 0 || diff[1] !== 0 || diff[2] !== 0) b = i;
  }
  if (b === -1) return [];
  for (let i = 0; i < n && c === -1; i++) {
    if (i === a || i === b) continue;
    const cr = cross(sub(pts[b], pts[a]), sub(pts[i], pts[a]));
    if (cr[0] !== 0 || cr[1] !== 0 || cr[2] !== 0) c = i;
  }
  if (c === -1) return [];
  for (let i = 0; i < n && d === -1; i++) {
    if (i === a || i === b || i === c) continue;
    if (orient(pts, a, b, c, i) !== 0) d = i;
  }
  if (d === -1) return [];

  // Ensure consistent orientation
  if (orient(pts, a, b, c, d) > 0) [b, c] = [c, b];

  // Initialize hull with 4 faces of tetrahedron
  type Face = [number, number, number];
  let faces: Face[] = [
    [a, b, c], [a, c, d], [a, d, b], [b, d, c]
  ];

  // Add remaining points
  for (let i = 0; i < n; i++) {
    if (i === a || i === b || i === c || i === d) continue;
    // Find visible faces
    const visible = faces.filter(([fi, fj, fk]) => orient(pts, fi, fj, fk, i) < 0);
    if (visible.length === 0) continue;
    // Find horizon edges
    const edgeCount = new Map<string, number>();
    for (const [fi, fj, fk] of visible) {
      for (const [e1, e2] of [[fi,fj],[fj,fk],[fk,fi]]) {
        const key = `${Math.min(e1,e2)},${Math.max(e1,e2)}`;
        edgeCount.set(key, (edgeCount.get(key) ?? 0) + 1);
      }
    }
    const horizon: [number, number][] = [];
    for (const [fi, fj, fk] of visible) {
      for (const [e1, e2] of [[fi,fj],[fj,fk],[fk,fi]]) {
        const key = `${Math.min(e1,e2)},${Math.max(e1,e2)}`;
        if (edgeCount.get(key) === 1) horizon.push([e1, e2]);
      }
    }
    // Remove visible faces and add new ones
    const visSet = new Set(visible.map(f => f.join(',')));
    faces = faces.filter(f => !visSet.has(f.join(',')));
    for (const [e1, e2] of horizon) {
      faces.push([e1, e2, i]);
    }
  }

  return faces;
}

/** Check if point p is inside or on the convex hull */
export function isInsideHull(p: Vec3, faces: [number,number,number][], pts: Vec3[]): boolean {
  for (const [a, b, c] of faces) {
    const n = cross(sub(pts[b], pts[a]), sub(pts[c], pts[a]));
    const d = dot(n, sub(p, pts[a]));
    if (d > 1e-9) return false;
  }
  return true;
}
