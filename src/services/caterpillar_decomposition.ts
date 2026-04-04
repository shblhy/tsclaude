/**
 * Caterpillar Tree Decomposition.
 * A caterpillar is a tree where all nodes are within distance 1 of a central path (the spine).
 * Equivalently, removing all leaf nodes yields a path (possibly empty).
 *
 * Algorithm: remove all leaves; check if remaining graph is a simple path.
 * Time: O(n)  Space: O(n)
 */

export class CaterpillarDecomposition {
  private n: number;
  private adj: Map<number, Set<number>>;
  private spine_: number[] = [];

  constructor(n: number) {
    this.n = n;
    this.adj = new Map();
    for (let i = 1; i <= n; i++) this.adj.set(i, new Set());
  }

  addEdge(u: number, v: number): void {
    this.adj.get(u)!.add(v);
    this.adj.get(v)!.add(u);
  }

  isCaterpillar(): boolean {
    if (this.n <= 2) {
      this.spine_ = Array.from({ length: this.n }, (_, i) => i + 1);
      return true;
    }

    // Copy adjacency as degree map
    const degree = new Map<number, number>();
    const neighbors = new Map<number, Set<number>>();
    for (const [u, nbrs] of this.adj) {
      degree.set(u, nbrs.size);
      neighbors.set(u, new Set(nbrs));
    }

    // Remove all leaves (degree 1 nodes)
    const queue: number[] = [];
    for (const [u, d] of degree) {
      if (d <= 1) queue.push(u);
    }

    const removed = new Set<number>();
    for (const u of queue) {
      removed.add(u);
      for (const v of neighbors.get(u)!) {
        if (!removed.has(v)) {
          neighbors.get(v)!.delete(u);
          degree.set(v, degree.get(v)! - 1);
        }
      }
    }

    // Remaining nodes form the spine
    const spineNodes = [...degree.keys()].filter((u) => !removed.has(u));

    if (spineNodes.length === 0) {
      // All nodes were leaves - star or single edge
      this.spine_ = [];
      return true;
    }

    // Spine must be a simple path: all spine nodes have degree <= 2 in the spine
    for (const u of spineNodes) {
      const spineNeighbors = [...(neighbors.get(u) ?? [])].filter(
        (v) => !removed.has(v)
      );
      if (spineNeighbors.length > 2) {
        return false;
      }
    }

    // Check spine is connected (no isolated components)
    const spineSet = new Set(spineNodes);
    const visited = new Set<number>();
    const startNode = spineNodes[0];
    const bfsQueue = [startNode];
    visited.add(startNode);
    while (bfsQueue.length > 0) {
      const u = bfsQueue.shift()!;
      for (const v of neighbors.get(u)!) {
        if (spineSet.has(v) && !visited.has(v)) {
          visited.add(v);
          bfsQueue.push(v);
        }
      }
    }
    if (visited.size !== spineNodes.length) return false;

    // Build spine path order
    this.spine_ = this.buildSpinePath(spineNodes, neighbors, removed);
    return true;
  }

  private buildSpinePath(
    spineNodes: number[],
    neighbors: Map<number, Set<number>>,
    removed: Set<number>
  ): number[] {
    if (spineNodes.length === 0) return [];
    if (spineNodes.length === 1) return [spineNodes[0]];

    // Find endpoint (degree 1 in spine)
    const spineSet = new Set(spineNodes);
    let start = spineNodes[0];
    for (const u of spineNodes) {
      const sd = [...(neighbors.get(u) ?? [])].filter((v) => spineSet.has(v)).length;
      if (sd === 1) { start = u; break; }
    }

    const path = [start];
    let prev = -1;
    let cur = start;
    while (true) {
      const next = [...(neighbors.get(cur) ?? [])].find(
        (v) => spineSet.has(v) && v !== prev
      );
      if (next === undefined) break;
      path.push(next);
      prev = cur;
      cur = next;
    }
    return path;
  }

  getSpine(): number[] { return this.spine_; }
}
