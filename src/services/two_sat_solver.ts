/**
 * TwoSatSolver - 2-SAT 问题求解器
 * - 基于 Kosaraju SCC 算法
 * - 判断 2-SAT 是否可满足并给出赋值
 * - 节点编码：变量 i 的正文字 = 2*i，负文字 = 2*i+1
 */

export class TwoSatSolver {
  private n: number;
  private graph: number[][];
  private rGraph: number[][];

  constructor(n: number) {
    this.n = n;
    this.graph = Array.from({ length: 2 * n }, () => []);
    this.rGraph = Array.from({ length: 2 * n }, () => []);
  }

  // Add clause: (var_a with value !negA) OR (var_b with value !negB)
  // negA=false means literal is positive (x_a), negA=true means negated (!x_a)
  addClause(a: number, negA: boolean, b: number, negB: boolean): void {
    // literal for (a, neg): pos = 2*a, neg = 2*a+1
    const litA = negA ? 2 * a + 1 : 2 * a;
    const litB = negB ? 2 * b + 1 : 2 * b;
    // NOT litA -> litB
    this.addEdge(litA ^ 1, litB);
    // NOT litB -> litA
    this.addEdge(litB ^ 1, litA);
  }

  private addEdge(u: number, v: number): void {
    this.graph[u].push(v);
    this.rGraph[v].push(u);
  }

  solve(): boolean[] | null {
    const n2 = 2 * this.n;
    const visited = new Uint8Array(n2);
    const order: number[] = [];

    const dfs1 = (u: number) => {
      const stack: [number, number][] = [[u, 0]];
      while (stack.length > 0) {
        const [node, idx] = stack[stack.length - 1];
        if (idx === 0) visited[node] = 1;
        if (idx < this.graph[node].length) {
          stack[stack.length - 1][1]++;
          const v = this.graph[node][idx];
          if (!visited[v]) stack.push([v, 0]);
        } else {
          order.push(node);
          stack.pop();
        }
      }
    };

    for (let i = 0; i < n2; i++) {
      if (!visited[i]) dfs1(i);
    }

    const comp = new Int32Array(n2).fill(-1);
    let c = 0;

    const dfs2 = (start: number, c: number) => {
      const stack = [start];
      while (stack.length > 0) {
        const u = stack.pop()!;
        if (comp[u] !== -1) continue;
        comp[u] = c;
        for (const v of this.rGraph[u]) {
          if (comp[v] === -1) stack.push(v);
        }
      }
    };

    for (let i = n2 - 1; i >= 0; i--) {
      const u = order[i];
      if (comp[u] === -1) dfs2(u, c++);
    }

    const result: boolean[] = new Array(this.n);
    for (let i = 0; i < this.n; i++) {
      const pos = 2 * i;
      const neg = 2 * i + 1;
      if (comp[pos] === comp[neg]) return null;
      // x_i is true if its positive literal has higher comp number (later in topo order = earlier in reverse)
      result[i] = comp[pos] > comp[neg];
    }
    return result;
  }
}
