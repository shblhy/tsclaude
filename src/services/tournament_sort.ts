// Tournament Sort uses a tournament tree (winner tree) to sort in O(n log n)
export function tournamentSort<T>(
  arr: T[],
  cmp: (a: T, b: T) => number = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
): T[] {
  const n = arr.length;
  if (n <= 1) return [...arr];

  // Build a tournament tree of size 2*n using indices into arr
  // Leaf nodes are at positions n..2n-1, internal at 1..n-1
  const NONE = -1;
  const tree = new Array<number>(2 * n).fill(NONE);
  const used = new Array<boolean>(n).fill(false);

  // Initialize leaves
  for (let i = 0; i < n; i++) tree[n + i] = i;

  // Build tree bottom-up
  const winner = (a: number, b: number): number => {
    if (a === NONE) return b;
    if (b === NONE) return a;
    return cmp(arr[a], arr[b]) <= 0 ? a : b;
  };

  for (let i = n - 1; i >= 1; i--) {
    tree[i] = winner(tree[2 * i], tree[2 * i + 1]);
  }

  const result: T[] = [];

  for (let k = 0; k < n; k++) {
    const winIdx = tree[1];
    result.push(arr[winIdx]);
    used[winIdx] = true;

    // Replace winner with NONE and replay
    let pos = n + winIdx;
    tree[pos] = NONE;
    pos = Math.floor(pos / 2);
    while (pos >= 1) {
      tree[pos] = winner(tree[2 * pos], tree[2 * pos + 1]);
      pos = Math.floor(pos / 2);
    }
  }

  return result;
}
