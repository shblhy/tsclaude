/**
 * Polygon Triangulation using Ear-Clipping (Two-Eyes algorithm).
 * Decomposes a simple polygon into triangles. Works for any simple polygon
 * (convex or concave) without holes.
 * Time: O(n^2)  Space: O(n)
 *
 * By the two-ears theorem, every polygon with >= 4 vertices has at least 2 ears.
 */

export type Point = [number, number];
export type Triangle = [Point, Point, Point];

/** Signed area of triangle (positive if CCW) */
function cross(o: Point, a: Point, b: Point): number {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

/** Unsigned area of triangle */
export function triangleArea(a: Point, b: Point, c: Point): number {
  return Math.abs(cross(a, b, c)) / 2;
}

/** Check if point p is inside or on the triangle (a, b, c) - using barycentric test */
function pointInTriangle(p: Point, a: Point, b: Point, c: Point): boolean {
  const d1 = cross(a, b, p);
  const d2 = cross(b, c, p);
  const d3 = cross(c, a, p);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

/** Check if vertex at index i is a convex (ear-candidate) vertex in the polygon */
function isConvex(poly: Point[], i: number): boolean {
  const n = poly.length;
  const prev = poly[(i - 1 + n) % n];
  const curr = poly[i];
  const next = poly[(i + 1) % n];
  return cross(prev, curr, next) > 0;
}

/** Check if vertex i is an ear (convex and no other vertex inside the triangle) */
function isEar(poly: Point[], i: number): boolean {
  const n = poly.length;
  if (!isConvex(poly, i)) return false;
  const prev = poly[(i - 1 + n) % n];
  const curr = poly[i];
  const next = poly[(i + 1) % n];
  for (let j = 0; j < n; j++) {
    if (j === (i - 1 + n) % n || j === i || j === (i + 1) % n) continue;
    if (pointInTriangle(poly[j], prev, curr, next)) return false;
  }
  return true;
}

/**
 * Triangulate a simple polygon using ear-clipping.
 * Polygon vertices should be in CCW order for correct orientation.
 * If CW, result is still correct (reversed winding).
 * @returns Array of triangles, each a triple of [x,y] points
 */
export function triangulatePolygon(polygon: number[][]): Triangle[] {
  const n = polygon.length;
  if (n < 3) return [];

  // Ensure CCW orientation
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % n];
    area += a[0] * b[1] - b[0] * a[1];
  }

  let poly: Point[] = polygon.map((p) => [p[0], p[1]] as Point);
  if (area < 0) poly = poly.reverse(); // ensure CCW

  const triangles: Triangle[] = [];

  while (poly.length > 3) {
    const len = poly.length;
    let clipped = false;
    for (let i = 0; i < len; i++) {
      if (isEar(poly, i)) {
        const prev = poly[(i - 1 + len) % len];
        const curr = poly[i];
        const next = poly[(i + 1) % len];
        triangles.push([prev, curr, next]);
        poly.splice(i, 1);
        clipped = true;
        break;
      }
    }
    if (!clipped) break; // degenerate polygon
  }

  if (poly.length === 3) {
    triangles.push([poly[0], poly[1], poly[2]]);
  }

  return triangles;
}
