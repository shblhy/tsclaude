interface HamiltonianResult {
  exists: boolean;
  path?: number[];
}

export function hamiltonianPath(adj: boolean[][]): HamiltonianResult {
  const n = adj.length;
  if (n === 0) return { exists: false };
  if (n === 1) return { exists: true, path: [0] };
  
  const full = (1 << n) - 1;
  // dp[mask][v] = can we visit exactly nodes in mask, ending at v?
  const dp: boolean[][] = Array.from({ length: 1 << n }, () => new Array(n).fill(false));
  const parent: number[][] = Array.from({ length: 1 << n }, () => new Array(n).fill(-1));
  
  // Base case: single nodes
  for (let v = 0; v < n; v++) dp[1 << v][v] = true;
  
  for (let mask = 1; mask <= full; mask++) {
    for (let v = 0; v < n; v++) {
      if (!dp[mask][v]) continue;
      if (!(mask & (1 << v))) continue;
      
      for (let u = 0; u < n; u++) {
        if (mask & (1 << u)) continue; // already visited
        if (!adj[v][u]) continue;
        
        const newMask = mask | (1 << u);
        if (!dp[newMask][u]) {
          dp[newMask][u] = true;
          parent[newMask][u] = v;
        }
      }
    }
  }
  
  // Check if full Hamiltonian path exists
  for (let v = 0; v < n; v++) {
    if (dp[full][v]) {
      // Reconstruct path
      const path: number[] = [];
      let mask = full;
      let cur = v;
      while (cur !== -1) {
        path.push(cur);
        const prev = parent[mask][cur];
        mask ^= (1 << cur);
        cur = prev;
      }
      return { exists: true, path: path.reverse() };
    }
  }
  
  return { exists: false };
}
