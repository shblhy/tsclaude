// Activity Selection: greedy O(n log n) and weighted DP O(n log n)

interface Activity { start: number; end: number; }
interface WeightedActivity extends Activity { weight: number; }

export function activitySelection(activities: Activity[]): number[] {
  const sorted = activities
    .map((a, i) => ({ ...a, i }))
    .sort((a, b) => a.end - b.end);

  const selected: number[] = [];
  let lastEnd = -Infinity;

  for (const a of sorted) {
    if (a.start >= lastEnd) {
      selected.push(a.i);
      lastEnd = a.end;
    }
  }
  return selected;
}

function binarySearchLatest(sorted: WeightedActivity[], idx: number): number {
  const target = sorted[idx].start;
  let lo = 0, hi = idx - 1, result = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid].end <= target) { result = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  return result;
}

export function weightedActivitySelection(activities: WeightedActivity[]): number {
  const sorted = [...activities].sort((a, b) => a.end - b.end);
  const n = sorted.length;
  const dp = new Array(n + 1).fill(0);

  for (let i = 0; i < n; i++) {
    const p = binarySearchLatest(sorted, i);
    dp[i + 1] = Math.max(dp[i], sorted[i].weight + dp[p + 1]);
  }

  return dp[n];
}
