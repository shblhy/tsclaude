interface NodeInfo {
  tailLength: number;
  cycleLength: number;
  cycleEntry: number;
}

export class FunctionalGraph {
  private f: number[];
  private n: number;
  private _cycles: number[][] | null = null;

  constructor(f: number[]) {
    this.f = f;
    this.n = f.length;
  }

  findCycles(): number[][] {
    if (this._cycles) return this._cycles;
    const visited = new Array(this.n).fill(0); // 0=unvisited, 1=in-progress, 2=done
    const inStack = new Array(this.n).fill(-1);
    const cycles: number[][] = [];

    for (let start = 0; start < this.n; start++) {
      if (visited[start] !== 0) continue;
      const path: number[] = [];
      let cur = start;
      
      while (visited[cur] === 0) {
        visited[cur] = 1;
        inStack[cur] = path.length;
        path.push(cur);
        cur = this.f[cur];
      }
      
      if (visited[cur] === 1 && inStack[cur] !== -1) {
        // Found a new cycle
        const cycleStart = inStack[cur];
        cycles.push(path.slice(cycleStart));
      }
      
      for (const node of path) {
        if (visited[node] === 1) visited[node] = 2;
        inStack[node] = -1;
      }
    }
    
    this._cycles = cycles;
    return cycles;
  }

  kthIterate(node: number, k: number): number {
    let cur = node;
    for (let i = 0; i < k; i++) cur = this.f[cur];
    return cur;
  }

  nodeInfo(node: number): NodeInfo {
    // Find which cycle this node leads to
    const visited = new Set<number>();
    const path: number[] = [];
    let cur = node;
    
    while (!visited.has(cur)) {
      visited.add(cur);
      path.push(cur);
      cur = this.f[cur];
    }
    
    // cur is the cycle entry
    const cycleEntry = cur;
    const tailLength = path.indexOf(cycleEntry);
    
    // Find cycle length
    let cycleLength = 1;
    let next = this.f[cycleEntry];
    while (next !== cycleEntry) { cycleLength++; next = this.f[next]; }
    
    return { tailLength, cycleLength, cycleEntry };
  }
}
