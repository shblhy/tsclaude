export function bfs(adj: Map<number, number[]>, start: number, returnDist?: boolean): number[] {
  const visited = new Set<number>();
  const queue: number[] = [start];
  const dist = new Map<number, number>([[start, 0]]);
  const order: number[] = [];
  visited.add(start);
  while (queue.length) {
    const node = queue.shift()!;
    order.push(node);
    for (const next of (adj.get(node) || [])) {
      if (!visited.has(next)) {
        visited.add(next);
        dist.set(next, (dist.get(node) || 0) + 1);
        queue.push(next);
      }
    }
  }
  if (returnDist) {
    const result: number[] = [];
    const maxNode = Math.max(...adj.keys());
    for (let i = 0; i <= maxNode; i++) result.push(dist.get(i) ?? -1);
    return result;
  }
  return order;
}
