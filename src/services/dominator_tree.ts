/**
 * DominatorTree - 支配树
 * - 使用 Lengauer-Tarjan 算法的简化版本
 * - idom[v] = 节点 v 的直接支配节点
 * - dominates(u, v) = u 是否支配 v
 */

export class DominatorTree {
  private n: number;
  private root: number;
  private adj: number[][];
  private idomArr: number[];
  private built = false;

  constructor(n: number, root: number) {
    this.n = n;
    this.root = root;
    this.adj = Array.from({ length: n }, () => []);
    this.idomArr = new Array(n).fill(-1);
  }

  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
  }

  build(): void {
    // Simple iterative dataflow algorithm (Cooper et al.)
    const n = this.n;
    const root = this.root;

    // BFS order for post-order numbering
    const postOrder: number[] = [];
    const visited = new Uint8Array(n);
    const preds: number[][] = Array.from({ length: n }, () => []);

    // Build predecessor list
    for (let u = 0; u < n; u++) {
      for (const v of this.adj[u]) {
        preds[v].push(u);
      }
    }

    // DFS to get reverse post-order
    const stack: [number, number][] = [[root, 0]];
    visited[root] = 1;
    while (stack.length > 0) {
      const [u, idx] = stack[stack.length - 1];
      if (idx < this.adj[u].length) {
        stack[stack.length - 1][1]++;
        const v = this.adj[u][idx];
        if (!visited[v]) {
          visited[v] = 1;
          stack.push([v, 0]);
        }
      } else {
        postOrder.push(u);
        stack.pop();
      }
    }

    const postNum = new Int32Array(n).fill(-1);
    postOrder.forEach((u, i) => (postNum[u] = i));

    const idom = new Int32Array(n).fill(-1);
    idom[root] = root;

    const intersect = (a: number, b: number): number => {
      while (a !== b) {
        while (postNum[a] < postNum[b]) a = idom[a];
        while (postNum[b] < postNum[a]) b = idom[b];
      }
      return a;
    };

    let changed = true;
    while (changed) {
      changed = false;
      // Process in reverse post-order (excluding root)
      for (let i = postOrder.length - 1; i >= 0; i--) {
        const b = postOrder[i];
        if (b === root) continue;

        let newIdom = -1;
        for (const p of preds[b]) {
          if (idom[p] === -1) continue;
          if (newIdom === -1) {
            newIdom = p;
          } else {
            newIdom = intersect(newIdom, p);
          }
        }

        if (newIdom !== -1 && idom[b] !== newIdom) {
          idom[b] = newIdom;
          changed = true;
        }
      }
    }

    this.idomArr = Array.from(idom);
    this.built = true;
  }

  idom(v: number): number {
    if (!this.built) this.build();
    return this.idomArr[v];
  }

  dominates(u: number, v: number): boolean {
    if (!this.built) this.build();
    let cur = v;
    while (cur !== this.root) {
      if (cur === u) return true;
      const parent = this.idomArr[cur];
      if (parent === cur) break;
      cur = parent;
    }
    return cur === u;
  }
}
