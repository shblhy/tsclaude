/** BK-Tree: metric-space data structure for nearest-neighbor search under a distance function */

interface BKNode<T> {
  value: T;
  children: Map<number, BKNode<T>>;
}

export class BKTree<T> {
  private root: BKNode<T> | null = null;
  private readonly dist: (a: T, b: T) => number;

  constructor(distanceFn: (a: T, b: T) => number) {
    this.dist = distanceFn;
  }

  /** Insert a value into the tree */
  add(value: T): void {
    if (this.root === null) {
      this.root = { value, children: new Map() };
      return;
    }
    let node = this.root;
    while (true) {
      const d = this.dist(value, node.value);
      if (d === 0) return; // duplicate
      const child = node.children.get(d);
      if (child === undefined) {
        node.children.set(d, { value, children: new Map() });
        return;
      }
      node = child;
    }
  }

  /** Find all values within tolerance distance of query */
  search(query: T, tolerance: number): T[] {
    if (this.root === null) return [];
    const results: T[] = [];
    const stack: BKNode<T>[] = [this.root];
    while (stack.length > 0) {
      const node = stack.pop()!;
      const d = this.dist(query, node.value);
      if (d <= tolerance) results.push(node.value);
      for (const [childDist, child] of node.children) {
        if (Math.abs(childDist - d) <= tolerance) {
          stack.push(child);
        }
      }
    }
    return results;
  }
}
