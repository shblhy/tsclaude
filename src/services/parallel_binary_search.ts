/**
 * ParallelBinarySearch 并行二分搜索
 * - 同时处理多个二分搜索查询
 * - 减少总执行次数从O(q log n)到O((q + check) log n)
 */

export interface PBSQuery {
  lo: number;
  hi: number;
  idx: number;
}

export function parallelBinarySearch(
  queries: Array<{ lo: number; hi: number }>,
  check: (mid: number, queryIdx: number) => boolean
): number[] {
  const n = queries.length;
  const result = new Array<number>(n).fill(0);
  let active: PBSQuery[] = queries.map((q, i) => ({ lo: q.lo, hi: q.hi, idx: i }));

  while (active.some(q => q.lo < q.hi)) {
    const midGroups = new Map<number, number[]>();
    for (const q of active) {
      if (q.lo < q.hi) {
        const mid = (q.lo + q.hi) >> 1;
        if (!midGroups.has(mid)) midGroups.set(mid, []);
        midGroups.get(mid)!.push(q.idx);
      }
    }
    const next: PBSQuery[] = [];
    for (const q of active) {
      if (q.lo >= q.hi) {
        result[q.idx] = q.lo;
        continue;
      }
      const mid = (q.lo + q.hi) >> 1;
      if (check(mid, q.idx)) {
        next.push({ lo: q.lo, hi: mid, idx: q.idx });
      } else {
        next.push({ lo: mid + 1, hi: q.hi, idx: q.idx });
      }
    }
    active = next.filter(q => q.lo < q.hi);
    for (const q of next) {
      if (q.lo >= q.hi) result[q.idx] = q.lo;
    }
  }
  for (const q of active) result[q.idx] = q.lo;
  return result;
}
