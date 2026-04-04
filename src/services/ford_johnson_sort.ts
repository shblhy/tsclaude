// Ford-Johnson (merge-insertion) sort: minimizes comparisons; O(n log n)

function jacobsthal(n: number): number[] {
  // Jacobsthal sequence for insertion order
  const seq = [0, 1];
  while (seq[seq.length - 1] < n) {
    const len = seq.length;
    seq.push(seq[len-1] + 2 * seq[len-2]);
  }
  return seq;
}

function binaryInsert(sorted: number[], val: number): void {
  let lo = 0, hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] < val) lo = mid + 1; else hi = mid;
  }
  sorted.splice(lo, 0, val);
}

export function fordJohnsonSort(arr: number[]): number[] {
  const n = arr.length;
  if (n <= 1) return [...arr];
  if (n === 2) return arr[0] <= arr[1] ? [...arr] : [arr[1], arr[0]];

  // Pair up elements and sort each pair
  const pairs: [number, number][] = [];
  for (let i = 0; i < n - 1; i += 2) {
    pairs.push(arr[i] <= arr[i+1] ? [arr[i], arr[i+1]] : [arr[i+1], arr[i]]);
  }
  const hasOdd = n % 2 === 1;
  const straggler = hasOdd ? arr[n-1] : undefined;

  // Recursively sort the larger elements of each pair
  const largers = fordJohnsonSort(pairs.map(p => p[1]));

  // Build main chain from sorted largers + their smaller counterparts
  // Map sorted largers back to their smaller partners
  const pairMap = new Map<number, number[]>();
  for (const [s, l] of pairs) {
    if (!pairMap.has(l)) pairMap.set(l, []);
    pairMap.get(l)!.push(s);
  }

  const chain: number[] = [...largers];
  // Insert first smaller (partner of chain[0])
  const firsts = pairMap.get(largers[0])!;
  binaryInsert(chain, firsts[firsts.length > 1 ? firsts.length - 1 : 0]);
  pairMap.get(largers[0])!.pop();

  // Insert remaining smalls in Jacobsthal order
  const jac = jacobsthal(largers.length);
  const inserted = new Set<number>([0]);

  for (let ji = 2; ji < jac.length; ji++) {
    let idx = Math.min(jac[ji], largers.length) - 1;
    while (idx >= 0 && inserted.has(idx)) idx--;
    if (idx < 0) break;
    // Insert from idx down to last inserted
    const prevJ = jac[ji-1] - 1;
    for (let k = idx; k > prevJ; k--) {
      if (inserted.has(k)) continue;
      const smalls = pairMap.get(largers[k]) ?? [];
      for (const s of smalls.splice(0)) binaryInsert(chain, s);
      inserted.add(k);
    }
  }

  // Insert any remaining smalls
  for (let i = 0; i < largers.length; i++) {
    const smalls = pairMap.get(largers[i]) ?? [];
    for (const s of smalls) binaryInsert(chain, s);
  }

  if (straggler !== undefined) binaryInsert(chain, straggler);
  return chain;
}
