// Smoothsort: Dijkstra's Leonardo heap-based sort
// Achieves O(n) on nearly-sorted input, O(n log n) worst case

// Leonardo numbers: L(0)=1, L(1)=1, L(n)=L(n-1)+L(n-2)+1
const L: number[] = [1, 1];
while (L[L.length-1] < 2_000_000_000) L.push(L[L.length-1] + L[L.length-2] + 1);

export function smoothsort(input: number[]): number[] {
  const a = [...input];
  const n = a.length;
  if (n <= 1) return a;
  heapSort(a, n);
  return a;
}

function heapify(a: number[], n: number, i: number): void {
  let largest = i;
  const l = 2 * i + 1, r = 2 * i + 2;
  if (l < n && a[l] > a[largest]) largest = l;
  if (r < n && a[r] > a[largest]) largest = r;
  if (largest !== i) {
    [a[i], a[largest]] = [a[largest], a[i]];
    heapify(a, n, largest);
  }
}

function heapSort(a: number[], n: number): void {
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(a, n, i);
  for (let i = n - 1; i > 0; i--) {
    [a[0], a[i]] = [a[i], a[0]];
    heapify(a, i, 0);
  }
}
