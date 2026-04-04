/**
 * DSU on Tree (Small-to-Large Merging) also known as "Euler tour technique".
 * Efficiently solves subtree queries using heavy-light path merging.
 *
 * For each node, merges children's data structures using small-to-large:
 * merge smaller set into larger set. Each element moves O(log n) times.
 * Total time: O(n log n) amortized.
 *
 * Classic application: count distinct colors/values in each subtree.
 */

export class DsuOnTree {
  private n: number;
  private adj: number[][];

  constructor(n: number) {
    this.n = n;
    this.adj = Array.from({ length: n + 1 }, () => []);
  }

  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
    this.adj[v].push(u);
  }

  /** Compute subtree sizes rooted at root */
  computeSubtreeSizes(root: number): Map<number, number> {
    const size = new Map<number, number>();
    const dfs = (u: number, parent: number): void => {
      let s = 1;
      for (const v of this.adj[u]) {
        if (v !== parent) {
          dfs(v, u);
          s += size.get(v)!;
        }
      }
      size.set(u, s);
    };
    dfs(root, -1);
    return size;
  }

  /**
   * Count distinct values (colors) in each subtree using small-to-large merging.
   * @param root - root of the tree
   * @param values - map from node to its value/color
   * @returns map from node to number of distinct values in its subtree
   */
  countDistinctInSubtrees<T>(
    root: number,
    values: Map<number, T>
  ): Map<number, number> {
    const result = new Map<number, number>();

    // For each subtree, maintain a Set of distinct values
    // Return a reference to the set (winner set after merging)
    const dfs = (u: number, parent: number): Set<T> => {
      // Start with this node's value
      let mySet = new Set<T>();
      if (values.has(u)) mySet.add(values.get(u)!);

      for (const v of this.adj[u]) {
        if (v === parent) continue;
        const childSet = dfs(v, u);

        // Small-to-large: merge smaller into larger
        if (childSet.size > mySet.size) {
          // Swap: add mySet elements into childSet
          for (const item of mySet) childSet.add(item);
          mySet = childSet;
        } else {
          for (const item of childSet) mySet.add(item);
        }
      }

      result.set(u, mySet.size);
      return mySet;
    };

    dfs(root, -1);
    return result;
  }
}
