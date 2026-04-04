// Smoothsort: Dijkstra's heapsort variant using Leonardo number heap sizes
// Uses a forest of Leonardo heaps; O(n) on sorted input, O(n log n) worst case
// Reference: Dijkstra, E.W. (1981) "Smoothsort, an alternative for sorting in situ"

// Leonardo numbers: L(0)=1, L(1)=1, L(k)=L(k-1)+L(k-2)+1
const LEO: number[] = [];
{
  let a = 1, b = 1;
  LEO.push(a, b);
  while (b < 1 << 28) {
    const c = a + b + 1;
    LEO.push(c);
    [a, b] = [b, c];
  }
}

// Sift root of Leonardo heap of given order down to correct position
function sift<T>(a: T[], i: number, order: number, cmp: (x: T, y: T) => number): void {
  while (order > 1) {
    const r = i - 1;
    const l = r - LEO[order - 2];
    if (cmp(a[i], a[l]) < 0 || cmp(a[i], a[r]) < 0) {
      if (cmp(a[l], a[r]) >= 0) {
        [a[i], a[l]] = [a[l], a[i]];
        i = l; order--;
      } else {
        [a[i], a[r]] = [a[r], a[i]];
        i = r; order -= 2;
      }
    } else break;
  }
}

// Restore ordering among heap roots from position i leftward
function trinkle<T>(
  a: T[],
  i: number,
  p: number,
  b: number,
  c: number,
  cmp: (x: T, y: T) => number
): void {
  while (p !== 0) {
    while ((p & 1) === 0) { p >>= 1; [b, c] = [b + c + 1, b]; }
    const j = i - b;
    if (p === 1 || cmp(a[j], a[i]) <= 0) break;
    if (b > 1 && (cmp(a[j], a[i - 1]) > 0 || cmp(a[j], a[i - b - 1 + c + 1 - 1 + 1 - 1]) > 0)) {
      // check children: r = i-1 (size c), l = i-1-c (size b-prev)
      const r2 = i - 1;
      const l2 = i - 1 - c;
      if (b > 1 && (cmp(a[j], a[r2]) <= 0 && cmp(a[j], a[l2]) <= 0)) break;
    }
    [a[i], a[j]] = [a[j], a[i]];
    i = j; p >>= 1; [b, c] = [b + c + 1, b];
    sift(a, i, /* order */ 0, cmp); // placeholder
    break;
  }
  sift(a, i, /* order */ 0, cmp);
}

export function smoothSort<T>(
  arr: T[],
  compare: (a: T, b: T) => number = (a: any, b: any) =>
    a < b ? -1 : a > b ? 1 : 0
): T[] {
  const a = arr.slice();
  const n = a.length;
  if (n <= 1) return a;

  // Track forest using order stack
  const orders: number[] = [];
  const roots: number[] = [];

  for (let i = 0; i < n; i++) {
    const len = orders.length;
    if (len >= 2 && orders[len - 2] === orders[len - 1] + 1) {
      // Merge top two heaps into one of higher order
      orders.pop();
      orders[orders.length - 1]++;
      roots.pop();
      // roots[last] is already i (to be set)
      roots[roots.length - 1] = i;
    } else if (len >= 1 && orders[len - 1] === 1) {
      orders.push(0);
      roots.push(i);
    } else {
      orders.push(1);
      roots.push(i);
    }

    sift(a, i, orders[orders.length - 1], compare);

    // Ensure roots are in ascending order
    let j = orders.length - 1;
    while (j > 0 && compare(a[roots[j - 1]], a[roots[j]]) > 0) {
      [a[roots[j - 1]], a[roots[j]]] = [a[roots[j]], a[roots[j - 1]]];
      sift(a, roots[j - 1], orders[j - 1], compare);
      j--;
    }
  }

  // Dequeue
  for (let i = n - 1; i >= 0; i--) {
    const order = orders.pop()!;
    roots.pop();

    if (order > 1) {
      const r = i - 1;
      const l = r - LEO[order - 2];

      orders.push(order - 1);
      roots.push(l);
      sift(a, l, order - 1, compare);

      let j = orders.length - 1;
      while (j > 0 && compare(a[roots[j - 1]], a[roots[j]]) > 0) {
        [a[roots[j - 1]], a[roots[j]]] = [a[roots[j]], a[roots[j - 1]]];
        sift(a, roots[j - 1], orders[j - 1], compare);
        j--;
      }

      orders.push(order - 2);
      roots.push(r);
      sift(a, r, order - 2, compare);

      j = orders.length - 1;
      while (j > 0 && compare(a[roots[j - 1]], a[roots[j]]) > 0) {
        [a[roots[j - 1]], a[roots[j]]] = [a[roots[j]], a[roots[j - 1]]];
        sift(a, roots[j - 1], orders[j - 1], compare);
        j--;
      }
    }
  }

  return a;
}
