interface LayeredEdge {
  fromLayer: number;
  fromNode: number;
  toLayer: number;
  toNode: number;
  cost: number;
}

export class LayeredGraph {
  private nodes: number;
  private layers: number;
  private edges: LayeredEdge[] = [];

  constructor(nodes: number, layers: number) {
    this.nodes = nodes;
    this.layers = layers;
  }

  addEdge(fromLayer: number, fromNode: number, toLayer: number, toNode: number, cost: number): void {
    this.edges.push({ fromLayer, fromNode, toLayer, toNode, cost });
  }

  shortestPath(fromLayer: number, fromNode: number, toLayer: number, toNode: number): number {
    const n = this.nodes;
    const L = this.layers;
    const dist: number[][] = Array.from({ length: L }, () => new Array(n).fill(Infinity));
    dist[fromLayer][fromNode] = 0;
    
    // Build adjacency list
    const adj = new Map<string, [number, number, number][]>();
    for (const e of this.edges) {
      const key = `${e.fromLayer},${e.fromNode}`;
      if (!adj.has(key)) adj.set(key, []);
      adj.get(key)!.push([e.toLayer, e.toNode, e.cost]);
    }
    
    // Dijkstra
    const pq: [number, number, number][] = [[0, fromLayer, fromNode]];
    
    while (pq.length > 0) {
      pq.sort((a, b) => a[0] - b[0]);
      const [d, l, v] = pq.shift()!;
      if (d > dist[l][v]) continue;
      
      const neighbors = adj.get(`${l},${v}`) ?? [];
      for (const [nl, nv, w] of neighbors) {
        if (dist[l][v] + w < dist[nl][nv]) {
          dist[nl][nv] = dist[l][v] + w;
          pq.push([dist[nl][nv], nl, nv]);
        }
      }
    }
    
    return dist[toLayer][toNode];
  }
}
