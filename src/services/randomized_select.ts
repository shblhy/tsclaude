function partition(arr: number[], lo: number, hi: number): number {
  // Use median-of-three pivot for better average performance
  const mid = (lo + hi) >> 1;
  if (arr[mid] < arr[lo]) [arr[lo], arr[mid]] = [arr[mid], arr[lo]];
  if (arr[hi] < arr[lo]) [arr[lo], arr[hi]] = [arr[hi], arr[lo]];
  if (arr[mid] < arr[hi]) [arr[mid], arr[hi]] = [arr[hi], arr[mid]];
  const pivot = arr[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
  return i + 1;
}

function randomPartition(arr: number[], lo: number, hi: number): number {
  const r = lo + Math.floor(Math.random() * (hi - lo + 1));
  [arr[r], arr[hi]] = [arr[hi], arr[r]];
  return partition(arr, lo, hi);
}

export function randomizedSelect(arr: number[], k: number): number {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const p = randomPartition(arr, lo, hi);
    if (p === k) return arr[p];
    if (p < k) lo = p + 1;
    else hi = p - 1;
  }
  return arr[k];
}

export function quickSelect(arr: number[], k: number): number {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const p = partition(arr, lo, hi);
    if (p === k) return arr[p];
    if (p < k) lo = p + 1;
    else hi = p - 1;
  }
  return arr[k];
}
