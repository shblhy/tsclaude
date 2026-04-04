export class IncrementalSCC {
  private n: number;
  private edges: [number, number][] = [];
  private comp: number[];

  constructor(n: number) {
    this.n = n;
    this.comp = Array.from({ length: n }, (_, i) => i);
  }

  addEdge(u: number, v: number): void {
    this.edges.push([u, v]);
  }

  rebuildSCC(): number {
    const n = this.n;
    const adj: number[][] = Array.from({ length: n }, () => []);
    const radj: number[][] = Array.from({ length: n }, () => []);
    
    for (const [u, v] of this.edges) {
      adj[u].push(v);
      radj[v].push(u);
    }
    
    // Kosaraju's algorithm
    const visited = new Array(n).fill(false);
    const order: number[] = [];
    
    const dfs1 = (u: number) => {
      visited[u] = true;
      for (const v of adj[u]) if (!visited[v]) dfs1(v);
      order.push(u);
    };
    
    for (let i = 0; i < n; i++) if (!visited[i]) dfs1(i);
    
    this.comp = new Array(n).fill(-1);
    let numSCC = 0;
    
    const dfs2 = (u: number, c: number) => {
      this.comp[u] = c;
      for (const v of radj[u]) if (this.comp[v] === -1) dfs2(v, c);
    };
    
    for (let i = order.length - 1; i >= 0; i--) {
      if (this.comp[order[i]] === -1) {
        dfs2(order[i], numSCC++);
      }
    }
    
    return numSCC;
  }

  sccCount(): number {
    return this.n; // Before rebuildSCC, each node is its own SCC
  }

  sameComponent(u: number, v: number): boolean {
    return this.comp[u] === this.comp[v];
  }
}
