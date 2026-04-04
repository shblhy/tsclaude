/**
 * Virtual Tree (Auxiliary Tree)
 * Given a tree and a set of key nodes, builds a compressed tree
 * containing only the key nodes and their pairwise LCAs.
 * Useful for tree DP problems where only a subset of nodes matter.
 */

export class VirtualTree {
  private n: number;
  private adj: number[][];
  private root: number;
  private depth: number[];
  private parent: number[][];
  private tin: number[];
  private LOG: number;
  private timer: number;

  constructor(n: number, edges: number[][], root: number) {
    this.n = n;
    this.root = root;
    this.adj = Array.from({ length: n + 1 }, () => []);
    this.LOG = Math.ceil(Math.log2(n + 1)) + 1;
    this.depth = new Array(n + 1).fill(0);
    this.parent = Array.from({ length: this.LOG }, () =>
      new Array(n + 1).fill(0)
    );
    this.tin = new Array(n + 1).fill(0);
    this.timer = 0;

    for (const [u, v] of edges) {
      this.adj[u].push(v);
      this.adj[v].push(u);
    }

    this.dfs(root, -1, 0);
  }

  private dfs(u: number, par: number, d: number): void {
    this.depth[u] = d;
    this.parent[0][u] = par === -1 ? u : par;
    this.tin[u] = this.timer++;
    for (let k = 1; k < this.LOG; k++) {
      this.parent[k][u] = this.parent[k - 1][this.parent[k - 1][u]];
    }
    for (const v of this.adj[u]) {
      if (v !== par) {
        this.dfs(v, u, d + 1);
      }
    }
  }

  /** Compute LCA of two nodes using binary lifting */
  lca(u: number, v: number): number {
    if (this.depth[u] < this.depth[v]) [u, v] = [v, u];
    let diff = this.depth[u] - this.depth[v];
    for (let k = 0; k < this.LOG; k++) {
      if ((diff >> k) & 1) u = this.parent[k][u];
    }
    if (u === v) return u;
    for (let k = this.LOG - 1; k >= 0; k--) {
      if (this.parent[k][u] !== this.parent[k][v]) {
        u = this.parent[k][u];
        v = this.parent[k][v];
      }
    }
    return this.parent[0][u];
  }

  /**
   * Build virtual tree from a set of key nodes.
   * Returns the nodes and edges of the virtual tree.
   */
  build(keyNodes: number[]): { nodes: number[]; edges: [number, number][] } {
    if (keyNodes.length === 0) return { nodes: [], edges: [] };
    if (keyNodes.length === 1) return { nodes: [keyNodes[0]], edges: [] };

    // Sort by DFS order (tin)
    const sorted = [...keyNodes].sort((a, b) => this.tin[a] - this.tin[b]);

    // Add LCAs of consecutive nodes
    const augmented: number[] = [...sorted];
    for (let i = 0; i + 1 < sorted.length; i++) {
      augmented.push(this.lca(sorted[i], sorted[i + 1]));
    }

    // Deduplicate and sort by DFS order
    const unique = [...new Set(augmented)].sort(
      (a, b) => this.tin[a] - this.tin[b]
    );

    // Also add LCAs of consecutive augmented nodes if needed
    const finalSet = new Set<number>(unique);
    for (let i = 0; i + 1 < unique.length; i++) {
      finalSet.add(this.lca(unique[i], unique[i + 1]));
    }

    const finalNodes = [...finalSet].sort((a, b) => this.tin[a] - this.tin[b]);

    // Build edges using a stack
    const edges: [number, number][] = [];
    const stack: number[] = [];

    for (const node of finalNodes) {
      if (stack.length === 0) {
        stack.push(node);
        continue;
      }
      // Pop nodes that are not ancestors of current node
      while (
        stack.length > 1 &&
        this.depth[stack[stack.length - 1]] >
          this.depth[this.lca(stack[stack.length - 1], node)]
      ) {
        const top = stack.pop()!;
        edges.push([stack[stack.length - 1], top]);
      }
      // Check if top of stack is ancestor of current node
      if (this.lca(stack[stack.length - 1], node) !== stack[stack.length - 1]) {
        const top = stack.pop()!;
        const l = this.lca(top, node);
        edges.push([l, top]);
        if (stack.length === 0 || stack[stack.length - 1] !== l) {
          stack.push(l);
        }
      }
      stack.push(node);
    }
    while (stack.length > 1) {
      const top = stack.pop()!;
      edges.push([stack[stack.length - 1], top]);
    }

    return { nodes: finalNodes, edges };
  }
}
