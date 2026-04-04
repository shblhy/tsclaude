// Gnome Sort (Stupid Sort): simple sorting algorithm similar to insertion sort
// A gnome moves forward comparing adjacent elements; if out of order, swaps and
// steps back; otherwise steps forward. Simple but O(n^2) in all cases.

export function gnomeSort<T>(
  arr: T[],
  compare: (a: T, b: T) => number = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const a = arr.slice();
  const n = a.length;
  let i = 0;

  while (i < n) {
    if (i === 0 || compare(a[i - 1], a[i]) <= 0) {
      i++;
    } else {
      [a[i], a[i - 1]] = [a[i - 1], a[i]];
      i--;
    }
  }

  return a;
}
