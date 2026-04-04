/** CriticalPath: Critical Path Method (CPM) for project scheduling on a DAG */
export class CriticalPath {
  private adj: Map<string, { to: string; weight: number }[]> = new Map();
  private nodes: Set<string> = new Set();

  addEdge(from: string, to: string, weight: number): void {
    if (!this.adj.has(from)) this.adj.set(from, []);
    this.adj.get(from)!.push({ to, weight });
    this.nodes.add(from);
    this.nodes.add(to);
  }

  compute(source: string, sink: string): {
    length: number;
    path: string[];
    earliestStart: Map<string, number>;
  } {
    // Topological sort (Kahn's algorithm)
    const inDeg = new Map<string, number>();
    for (const n of this.nodes) inDeg.set(n, 0);
    for (const [, edges] of this.adj)
      for (const { to } of edges) inDeg.set(to, (inDeg.get(to) ?? 0) + 1);

    const queue: string[] = [];
    for (const [n, d] of inDeg) if (d === 0) queue.push(n);
    const order: string[] = [];
    while (queue.length) {
      const u = queue.shift()!;
      order.push(u);
      for (const { to } of this.adj.get(u) ?? []) {
        const nd = inDeg.get(to)! - 1;
        inDeg.set(to, nd);
        if (nd === 0) queue.push(to);
      }
    }

    // Compute earliest start times (longest path from source)
    const es = new Map<string, number>();
    const prev = new Map<string, string>();
    for (const n of this.nodes) es.set(n, -Infinity);
    es.set(source, 0);

    for (const u of order) {
      if (es.get(u) === -Infinity) continue;
      for (const { to, weight } of this.adj.get(u) ?? []) {
        const newDist = es.get(u)! + weight;
        if (newDist > (es.get(to) ?? -Infinity)) {
          es.set(to, newDist);
          prev.set(to, u);
        }
      }
    }

    // Reconstruct path
    const path: string[] = [];
    let cur: string | undefined = sink;
    while (cur !== undefined) {
      path.unshift(cur);
      cur = prev.get(cur);
    }
    const validPath = path[0] === source ? path : [];

    return {
      length: es.get(sink) ?? -Infinity,
      path: validPath,
      earliestStart: es,
    };
  }
}
