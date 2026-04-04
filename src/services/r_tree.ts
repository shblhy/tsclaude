/** R-Tree: spatial indexing for multi-dimensional rectangles */

export interface BBox {
  minX: number; minY: number;
  maxX: number; maxY: number;
}

interface RNode<T> {
  bbox: BBox;
  children: RNode<T>[];
  data?: T;
  isLeaf: boolean;
}

function merge(a: BBox, b: BBox): BBox {
  return {
    minX: Math.min(a.minX, b.minX), minY: Math.min(a.minY, b.minY),
    maxX: Math.max(a.maxX, b.maxX), maxY: Math.max(a.maxY, b.maxY),
  };
}

function area(b: BBox): number {
  return (b.maxX - b.minX) * (b.maxY - b.minY);
}

function enlargement(b: BBox, entry: BBox): number {
  return area(merge(b, entry)) - area(b);
}

function overlaps(a: BBox, b: BBox): boolean {
  return a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY;
}

function calcBBox<T>(node: RNode<T>): BBox {
  if (node.children.length === 0) return node.bbox;
  let bbox = node.children[0].bbox;
  for (let i = 1; i < node.children.length; i++) bbox = merge(bbox, node.children[i].bbox);
  return bbox;
}

export class RTree<T> {
  private root: RNode<T>;
  private readonly maxEntries: number;
  private readonly minEntries: number;

  constructor(maxEntries = 9) {
    this.maxEntries = maxEntries;
    this.minEntries = Math.max(2, Math.floor(maxEntries * 0.4));
    this.root = { bbox: { minX:0,minY:0,maxX:0,maxY:0 }, children: [], isLeaf: true };
  }

  insert(bbox: BBox, data: T): void {
    const leaf: RNode<T> = { bbox, data, children: [], isLeaf: true };
    this.insertNode(leaf, this.root);
    if (this.root.children.length > this.maxEntries) {
      const [n1, n2] = this.split(this.root);
      this.root = { bbox: merge(n1.bbox, n2.bbox), children: [n1, n2], isLeaf: false };
    }
    this.root.bbox = calcBBox(this.root);
  }

  private insertNode(leaf: RNode<T>, node: RNode<T>): void {
    if (node.isLeaf) {
      node.children.push(leaf);
      node.bbox = calcBBox(node);
      return;
    }
    // Choose subtree with minimum enlargement
    let best = node.children[0];
    let bestEnl = enlargement(best.bbox, leaf.bbox);
    for (let i = 1; i < node.children.length; i++) {
      const enl = enlargement(node.children[i].bbox, leaf.bbox);
      if (enl < bestEnl || (enl === bestEnl && area(node.children[i].bbox) < area(best.bbox))) {
        best = node.children[i]; bestEnl = enl;
      }
    }
    this.insertNode(leaf, best);
    if (best.children.length > this.maxEntries) {
      const [n1, n2] = this.split(best);
      const idx = node.children.indexOf(best);
      node.children.splice(idx, 1, n1, n2);
    }
    node.bbox = calcBBox(node);
  }

  private split(node: RNode<T>): [RNode<T>, RNode<T>] {
    const isLeaf = node.isLeaf;
    // Sort by minX, split in half
    const sorted = node.children.slice().sort((a, b) => a.bbox.minX - b.bbox.minX);
    const mid = Math.floor(sorted.length / 2);
    const n1: RNode<T> = { bbox: { minX:0,minY:0,maxX:0,maxY:0 }, children: sorted.slice(0, mid), isLeaf };
    const n2: RNode<T> = { bbox: { minX:0,minY:0,maxX:0,maxY:0 }, children: sorted.slice(mid), isLeaf };
    n1.bbox = calcBBox(n1);
    n2.bbox = calcBBox(n2);
    return [n1, n2];
  }

  search(query: BBox): T[] {
    const result: T[] = [];
    const stack = [this.root];
    while (stack.length > 0) {
      const node = stack.pop()!;
      if (!overlaps(node.bbox, query)) continue;
      if (node.isLeaf && node.data === undefined) {
        // internal leaf container
        for (const child of node.children) {
          if (overlaps(child.bbox, query)) result.push(child.data as T);
        }
      } else if (node.data !== undefined) {
        result.push(node.data);
      } else {
        for (const child of node.children) stack.push(child);
      }
    }
    return result;
  }
}
