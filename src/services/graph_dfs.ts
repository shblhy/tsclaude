export function dfs(adj: Map<number, number[]>, start: number): number[] {
  const visited = new Set<number>();
  const order: number[] = [];
  const stack = [start];
  while (stack.length) {
    const node = stack.pop()!;
    if (visited.has(node)) continue;
    visited.add(node); order.push(node);
    for (const next of [...(adj.get(node) || [])].reverse()) {
      if (!visited.has(next)) stack.push(next);
    }
  }
  return order;
}

export function hasCycle(adj: Map<number, number[]>, n: number): boolean {
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Array(n).fill(WHITE);
  const dfsVisit = (u: number): boolean => {
    color[u] = GRAY;
    for (const v of (adj.get(u) || [])) {
      if (color[v] === GRAY) return true;
      if (color[v] === WHITE && dfsVisit(v)) return true;
    }
    color[u] = BLACK; return false;
  };
  for (let i = 0; i < n; i++) if (color[i] === WHITE && dfsVisit(i)) return true;
  return false;
}
