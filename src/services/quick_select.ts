export function quickSelect(arr: number[], k: number): number {
  const a = [...arr];
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    const pivot = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) { if (a[j] <= pivot) { [a[i], a[j]] = [a[j], a[i]]; i++; } }
    [a[i], a[hi]] = [a[hi], a[i]];
    if (i === k) break;
    if (i < k) lo = i + 1; else hi = i - 1;
  }
  return a[k];
}
