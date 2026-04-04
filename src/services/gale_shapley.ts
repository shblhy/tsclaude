// Returns matching[m] = w (which woman man m is matched to)
export function galeShapley(
  menPrefs: number[][],
  womenPrefs: number[][]
): number[] {
  const n = menPrefs.length;
  const matchM = new Array(n).fill(-1); // man -> woman
  const matchW = new Array(n).fill(-1); // woman -> man
  const nextProposal = new Array(n).fill(0);
  
  // Precompute women's preference ranks
  const rank: number[][] = womenPrefs.map(prefs => {
    const r = new Array(n);
    prefs.forEach((m, idx) => { r[m] = idx; });
    return r;
  });
  
  const free: number[] = Array.from({ length: n }, (_, i) => i);
  
  while (free.length > 0) {
    const m = free.pop()!;
    const w = menPrefs[m][nextProposal[m]++];
    
    if (matchW[w] === -1) {
      matchM[m] = w;
      matchW[w] = m;
    } else {
      const m2 = matchW[w];
      if (rank[w][m] < rank[w][m2]) {
        // w prefers m over m2
        matchM[m] = w;
        matchW[w] = m;
        matchM[m2] = -1;
        free.push(m2);
      } else {
        free.push(m);
      }
    }
  }
  
  return matchM;
}
