/**
 * Borůvka's Minimum Spanning Tree Algorithm
 * Parallel MST algorithm: each component picks its cheapest outgoing edge.
 * O(E log V) time, good for dense graphs and parallel implementations.
 */
export interface Edge {
  u: number;
  v: number;
  weight: number;
}

export interface MSTResult {
  edges: Edge[];
  totalWeight: number;
}

export class BoruvkaMST {
  private n: number;
  private edges: Edge[] = [];

  constructor(n: number) {
    this.n = n;
  }

  addEdge(u: number, v: number, weight: number): void {
    this.edges.push({ u, v, weight });
  }

  private find(parent: number[], x: number): number {
    if (parent[x] !== x) parent[x] = this.find(parent, parent[x]);
    return parent[x];
  }

  private union(parent: number[], rank: number[], x: number, y: number): boolean {
    const px = this.find(parent, x);
    const py = this.find(parent, y);
    if (px === py) return false;
    if (rank[px] < rank[py]) parent[px] = py;
    else if (rank[px] > rank[py]) parent[py] = px;
    else { parent[py] = px; rank[px]++; }
    return true;
  }

  compute(): MSTResult {
    const parent = Array.from({ length: this.n }, (_, i) => i);
    const rank = new Array<number>(this.n).fill(0);
    const mstEdges: Edge[] = [];
    let totalWeight = 0;
    let numComponents = this.n;

    while (numComponents > 1) {
      // cheapest[component] = cheapest edge leaving that component
      const cheapest = new Array<number | null>(this.n).fill(null);

      for (let i = 0; i < this.edges.length; i++) {
        const { u, v, weight } = this.edges[i];
        const pu = this.find(parent, u);
        const pv = this.find(parent, v);
        if (pu === pv) continue;

        if (cheapest[pu] === null || this.edges[cheapest[pu]!].weight > weight) {
          cheapest[pu] = i;
        }
        if (cheapest[pv] === null || this.edges[cheapest[pv]!].weight > weight) {
          cheapest[pv] = i;
        }
      }

      // Add cheapest edges
      let added = 0;
      for (let c = 0; c < this.n; c++) {
        if (cheapest[c] === null) continue;
        const edge = this.edges[cheapest[c]!];
        if (this.union(parent, rank, edge.u, edge.v)) {
          mstEdges.push(edge);
          totalWeight += edge.weight;
          numComponents--;
          added++;
        }
      }

      if (added === 0) break; // disconnected graph
    }

    return { edges: mstEdges, totalWeight };
  }
}
