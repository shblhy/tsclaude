export interface Interval {
  start: number;
  end: number;
}

export interface WeightedInterval extends Interval {
  weight: number;
}

// Greedy algorithm: select maximum number of non-overlapping intervals
export function maxIntervalScheduling(intervals: Interval[]): Interval[] {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a.end - b.end);
  const result: Interval[] = [sorted[0]];
  let lastEnd = sorted[0].end;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].start >= lastEnd) {
      result.push(sorted[i]);
      lastEnd = sorted[i].end;
    }
  }
  return result;
}

// Interval partitioning: minimum number of machines/rooms needed
export function intervalSchedulingPartitions(
  intervals: Interval[]
): Interval[][] {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  const partitions: { end: number; intervals: Interval[] }[] = [];
  for (const iv of sorted) {
    // Find a partition whose last interval ends before this starts
    let placed = false;
    for (const p of partitions) {
      if (iv.start >= p.end) {
        p.intervals.push(iv);
        p.end = iv.end;
        placed = true;
        break;
      }
    }
    if (!placed) {
      partitions.push({ end: iv.end, intervals: [iv] });
    }
  }
  return partitions.map((p) => p.intervals);
}

// DP: weighted interval scheduling — maximize total weight
export function weightedIntervalScheduling(
  intervals: WeightedInterval[]
): { weight: number; selected: WeightedInterval[] } {
  if (intervals.length === 0) return { weight: 0, selected: [] };
  const sorted = [...intervals].sort((a, b) => a.end - b.end);
  const n = sorted.length;
  // p[i] = largest index j < i such that sorted[j].end <= sorted[i].start
  const p = new Int32Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    for (let j = i - 1; j >= 0; j--) {
      if (sorted[j].end <= sorted[i].start) {
        p[i] = j;
        break;
      }
    }
  }
  const dp = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) {
    const iv = sorted[i - 1];
    const include = iv.weight + (p[i - 1] >= 0 ? dp[p[i - 1] + 1] : 0);
    dp[i] = Math.max(dp[i - 1], include);
  }
  // Backtrack
  const selected: WeightedInterval[] = [];
  let i = n;
  while (i > 0) {
    const iv = sorted[i - 1];
    const include = iv.weight + (p[i - 1] >= 0 ? dp[p[i - 1] + 1] : 0);
    if (include >= dp[i - 1]) {
      selected.unshift(iv);
      i = p[i - 1] + 1;
    } else {
      i--;
    }
  }
  return { weight: dp[n], selected };
}
