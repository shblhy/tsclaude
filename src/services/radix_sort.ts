export function radixSort(arr: number[]): number[] {
  if (arr.length === 0) return [];
  const max = Math.max(...arr);
  let exp = 1;
  let a = [...arr];
  while (Math.floor(max / exp) > 0) {
    const output = new Array(a.length).fill(0);
    const count = new Array(10).fill(0);
    for (const n of a) count[Math.floor(n / exp) % 10]++;
    for (let i = 1; i < 10; i++) count[i] += count[i - 1];
    for (let i = a.length - 1; i >= 0; i--) {
      const d = Math.floor(a[i] / exp) % 10;
      output[--count[d]] = a[i];
    }
    a = output;
    exp *= 10;
  }
  return a;
}
