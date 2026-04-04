/**
 * American Flag Sort - in-place MSD (most-significant digit) radix sort
 * Named after the American flag algorithm's partition-in-place property.
 * Uses byte-level buckets (256 buckets) per digit.
 * Time: O(n * k/d) where k=key length bits, d=digit bits. Space: O(1) extra.
 */

const NUM_BUCKETS = 256;

function getDigit(n: number, bytePos: number): number {
  return (n >>> (bytePos * 8)) & 0xff;
}

function numBytes(maxVal: number): number {
  if (maxVal === 0) return 1;
  let bytes = 0;
  let v = maxVal;
  while (v > 0) { v >>>= 8; bytes++; }
  return bytes;
}

function flagSortRange(arr: number[], lo: number, hi: number, bytePos: number): void {
  if (hi - lo <= 1 || bytePos < 0) return;

  // Count
  const count = new Array<number>(NUM_BUCKETS).fill(0);
  for (let i = lo; i < hi; i++) count[getDigit(arr[i], bytePos)]++;

  // Prefix sums → start indices
  const start = new Array<number>(NUM_BUCKETS);
  start[0] = lo;
  for (let b = 1; b < NUM_BUCKETS; b++) start[b] = start[b - 1] + count[b - 1];

  // In-place partition via counting sort
  const end = start.map((s, b) => s + count[b]);
  const cur = [...start];
  for (let b = 0; b < NUM_BUCKETS; b++) {
    while (cur[b] < end[b]) {
      const val = arr[cur[b]];
      const dest = getDigit(val, bytePos);
      if (dest === b) {
        cur[b]++;
      } else {
        [arr[cur[b]], arr[cur[dest]]] = [arr[cur[dest]], arr[cur[b]]];
        cur[dest]++;
      }
    }
  }

  // Recurse on each bucket
  for (let b = 0; b < NUM_BUCKETS; b++) {
    if (count[b] > 1) flagSortRange(arr, start[b], end[b], bytePos - 1);
  }
}

export function americanFlagSort(arr: number[]): number[] {
  if (arr.length <= 1) return [...arr];
  const a = [...arr];
  const maxVal = Math.max(...a);
  const bytes = numBytes(maxVal);
  flagSortRange(a, 0, a.length, bytes - 1);
  return a;
}
