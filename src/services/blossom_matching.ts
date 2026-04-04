/**
 * Edmond's Blossom Algorithm for maximum matching in general graphs.
 * Time complexity: O(V^3)
 * Returns match array where match[v] = u means v is matched to u, or -1 if unmatched.
 */
export function generalMatching(n: number, edges: [number, number][]): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }

  const match = new Array<number>(n).fill(-1);

  const find = (root: number): boolean => {
    const base = Array.from({ length: n }, (_, i) => i);
    const parent = new Array<number>(n).fill(-1);
    const used = new Array<boolean>(n).fill(false);

    used[root] = true;
    const queue: number[] = [root];
    let qi = 0;

    const lca = (a: number, b: number): number => {
      const visited = new Array<boolean>(n).fill(false);
      while (true) {
        a = base[a];
        visited[a] = true;
        if (match[a] === -1) break;
        a = parent[match[a]];
      }
      while (true) {
        b = base[b];
        if (visited[b]) return b;
        b = parent[match[b]];
      }
    };

    const markPath = (v: number, b: number, child: number, queue: number[]): void => {
      while (base[v] !== b) {
        const u = match[v];
        base[v] = b;
        base[u] = b;
        parent[v] = child;
        child = u;
        v = parent[u];
        queue.push(v);
        queue.push(u);
      }
    };

    while (qi < queue.length) {
      const v = queue[qi++];
      for (const to of adj[v]) {
        if (base[v] === base[to] || match[v] === to) continue;
        if (to === root || (match[to] !== -1 && parent[match[to]] !== -1)) {
          // Blossom found
          const curbase = lca(v, to);
          markPath(v, curbase, to, queue);
          markPath(to, curbase, v, queue);
          for (let i = 0; i < n; i++) {
            if (base[i] === curbase) {
              if (!used[i]) {
                used[i] = true;
                queue.push(i);
              }
            }
          }
        } else if (parent[to] === -1) {
          parent[to] = v;
          if (match[to] === -1) {
            // Augmenting path found
            let cur = to;
            while (cur !== -1) {
              const pv = parent[cur];
              const ppv = match[pv];
              match[cur] = pv;
              match[pv] = cur;
              cur = ppv;
            }
            return true;
          }
          const next = match[to];
          used[next] = true;
          queue.push(next);
        }
      }
    }
    return false;
  };

  for (let v = 0; v < n; v++) {
    if (match[v] === -1) find(v);
  }

  return match;
}
