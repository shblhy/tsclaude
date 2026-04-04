/** Gale-Shapley stable matching algorithm. O(n^2).
 *  Returns match[i] = acceptor matched to proposer i. */
export function stableMatching(
  proposerPrefs: number[][],
  acceptorPrefs: number[][]
): number[] {
  const n = proposerPrefs.length;
  const propMatch = new Array<number>(n).fill(-1);   // proposer -> acceptor
  const accMatch  = new Array<number>(n).fill(-1);   // acceptor -> proposer
  const nextProp  = new Array<number>(n).fill(0);    // next proposal index per proposer

  // Precompute acceptor rank tables for O(1) preference lookup
  const accRank: number[][] = acceptorPrefs.map((prefs) => {
    const rank = new Array(n).fill(0);
    prefs.forEach((p, i) => { rank[p] = i; });
    return rank;
  });

  const free: number[] = Array.from({ length: n }, (_, i) => i);

  while (free.length > 0) {
    const p = free.shift()!;
    const a = proposerPrefs[p][nextProp[p]++];
    if (accMatch[a] === -1) {
      // acceptor a is free -> match
      propMatch[p] = a;
      accMatch[a] = p;
    } else {
      const rival = accMatch[a];
      if (accRank[a][p] < accRank[a][rival]) {
        // a prefers p over rival -> reassign
        propMatch[p] = a;
        accMatch[a] = p;
        propMatch[rival] = -1;
        free.push(rival);
      } else {
        // a prefers rival -> p stays free
        free.push(p);
      }
    }
  }

  return propMatch;
}
