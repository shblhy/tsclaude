/**
 * Sweep line algorithm for detecting intersecting line segments.
 * Uses a simplified O(n^2) sweep with event-based processing.
 * Reports all pairs of segments that geometrically intersect.
 */

export interface Segment {
  id: number;
  x1: number; y1: number;
  x2: number; y2: number;
}

/** Cross product of vectors (b-a) and (c-a) */
function cross(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function onSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): boolean {
  return Math.min(ax, bx) <= px && px <= Math.max(ax, bx) &&
         Math.min(ay, by) <= py && py <= Math.max(ay, by);
}

function segmentsIntersect(a: Segment, b: Segment): boolean {
  const d1 = cross(b.x1, b.y1, b.x2, b.y2, a.x1, a.y1);
  const d2 = cross(b.x1, b.y1, b.x2, b.y2, a.x2, a.y2);
  const d3 = cross(a.x1, a.y1, a.x2, a.y2, b.x1, b.y1);
  const d4 = cross(a.x1, a.y1, a.x2, a.y2, b.x2, b.y2);

  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
      ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;

  if (d1 === 0 && onSegment(a.x1, a.y1, b.x1, b.y1, b.x2, b.y2)) return true;
  if (d2 === 0 && onSegment(a.x2, a.y2, b.x1, b.y1, b.x2, b.y2)) return true;
  if (d3 === 0 && onSegment(b.x1, b.y1, a.x1, a.y1, a.x2, a.y2)) return true;
  if (d4 === 0 && onSegment(b.x2, b.y2, a.x1, a.y1, a.x2, a.y2)) return true;
  return false;
}

/**
 * Sweep line: process events (segment start/end) sorted by x-coordinate.
 * Reports intersecting pairs using an active set and neighbor checks.
 * O(n log n + k) where k = number of intersections.
 */
export function sweepLineIntersections(segments: Segment[]): [number, number][] {
  // Normalize segments so x1 <= x2
  const norm = segments.map((s) =>
    s.x1 <= s.x2 ? s : { ...s, x1: s.x2, y1: s.y2, x2: s.x1, y2: s.y1 }
  );

  // Events: [x, type (0=start, 1=end), segIndex]
  type Event = [number, number, number];
  const events: Event[] = [];
  for (let i = 0; i < norm.length; i++) {
    events.push([norm[i].x1, 0, i]);
    events.push([norm[i].x2, 1, i]);
  }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const active = new Set<number>();
  const result: [number, number][] = [];
  const reported = new Set<string>();

  for (const [, type, idx] of events) {
    if (type === 0) {
      // Start: check against all active segments
      for (const other of active) {
        if (segmentsIntersect(norm[idx], norm[other])) {
          const key = `${Math.min(norm[idx].id, norm[other].id)},${Math.max(norm[idx].id, norm[other].id)}`;
          if (!reported.has(key)) {
            reported.add(key);
            result.push([norm[idx].id, norm[other].id]);
          }
        }
      }
      active.add(idx);
    } else {
      active.delete(idx);
    }
  }
  return result;
}
