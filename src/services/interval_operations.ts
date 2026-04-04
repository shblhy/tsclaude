/**
 * Interval Operations - merge, insert, intersect, subtract interval lists.
 * All operations assume intervals may be unsorted (sorted internally).
 */

type Interval = [number, number];

export function mergeIntervals(intervals: Interval[]): Interval[] {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const result: Interval[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = result[result.length - 1];
    if (sorted[i][0] <= last[1]) {
      last[1] = Math.max(last[1], sorted[i][1]);
    } else {
      result.push([...sorted[i]]);
    }
  }
  return result;
}

export function insertInterval(intervals: Interval[], newInterval: Interval): Interval[] {
  const all: Interval[] = [...intervals, newInterval];
  return mergeIntervals(all);
}

export function intersectIntervals(A: Interval[], B: Interval[]): Interval[] {
  const result: Interval[] = [];
  let i = 0, j = 0;
  while (i < A.length && j < B.length) {
    const lo = Math.max(A[i][0], B[j][0]);
    const hi = Math.min(A[i][1], B[j][1]);
    if (lo <= hi) result.push([lo, hi]);
    if (A[i][1] < B[j][1]) i++;
    else j++;
  }
  return result;
}

/** Returns A minus B (remove all points in B from A). */
export function subtractIntervals(A: Interval[], B: Interval[]): Interval[] {
  const result: Interval[] = [];
  let j = 0;
  for (const [a0, a1] of A) {
    let cur = a0;
    while (j < B.length && B[j][1] < cur) j++;
    let k = j;
    while (k < B.length && B[k][0] <= a1) {
      if (cur < B[k][0]) result.push([cur, B[k][0] - 1]);
      cur = B[k][1] + 1;
      k++;
    }
    if (cur <= a1) result.push([cur, a1]);
  }
  return result;
}
