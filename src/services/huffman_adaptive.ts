// Adaptive Huffman coding (FGK algorithm)
interface AHNode {
  symbol: number | null; // null for internal nodes
  weight: number;
  order: number; // node order number for swapping
  parent: AHNode | null;
  left: AHNode | null;
  right: AHNode | null;
}

export class AdaptiveHuffman {
  private nyt: AHNode; // Not Yet Transmitted node
  private root: AHNode;
  private symbols: Map<number, AHNode> = new Map();
  private nodeCount = 512;

  constructor() {
    this.nyt = { symbol: -1, weight: 0, order: this.nodeCount--, parent: null, left: null, right: null };
    this.root = this.nyt;
  }

  private getCode(node: AHNode): number[] {
    if (node === this.root) return [];
    const code: number[] = [];
    let cur: AHNode = node;
    while (cur.parent) {
      code.unshift(cur.parent.right === cur ? 1 : 0);
      cur = cur.parent;
    }
    return code;
  }

  encodeSymbol(sym: number): number[] {
    const bits: number[] = [];
    if (this.symbols.has(sym)) {
      const node = this.symbols.get(sym)!;
      bits.push(...this.getCode(node));
    } else {
      // NYT code + raw symbol (8 bits)
      bits.push(...this.getCode(this.nyt));
      for (let i = 7; i >= 0; i--) bits.push((sym >> i) & 1);
    }
    this.update(sym);
    return bits;
  }

  private findHighestOrderInBlock(weight: number, node: AHNode): AHNode {
    let best = node;
    const traverse = (n: AHNode | null): void => {
      if (!n) return;
      if (n.weight === weight && n.order > best.order && n !== node.parent) best = n;
      traverse(n.left);
      traverse(n.right);
    };
    traverse(this.root);
    return best;
  }

  private swap(a: AHNode, b: AHNode): void {
    if (a.parent === b || b.parent === a) return;
    const ap = a.parent!, bp = b.parent!;
    if (ap.left === a) ap.left = b; else ap.right = b;
    if (bp.left === b) bp.left = a; else bp.right = a;
    a.parent = bp;
    b.parent = ap;
    const tmp = a.order;
    a.order = b.order;
    b.order = tmp;
  }

  private update(sym: number): void {
    let node: AHNode;
    if (!this.symbols.has(sym)) {
      const newLeaf: AHNode = { symbol: sym, weight: 1, order: this.nodeCount--, parent: this.nyt, left: null, right: null };
      const newInternal: AHNode = { symbol: null, weight: 1, order: this.nodeCount--, parent: this.nyt.parent, left: this.nyt, right: newLeaf };
      if (this.nyt.parent) {
        if (this.nyt.parent.left === this.nyt) this.nyt.parent.left = newInternal;
        else this.nyt.parent.right = newInternal;
      } else {
        this.root = newInternal;
      }
      this.nyt.parent = newInternal;
      newLeaf.parent = newInternal;
      this.symbols.set(sym, newLeaf);
      node = newInternal.parent || newInternal;
    } else {
      node = this.symbols.get(sym)!;
    }

    while (node) {
      const leader = this.findHighestOrderInBlock(node.weight, node);
      if (leader !== node) this.swap(node, leader);
      node.weight++;
      if (!node.parent) break;
      node = node.parent;
    }
  }

  encode(data: Uint8Array | string): number[] {
    const bytes = typeof data === 'string'
      ? new Uint8Array(data.split('').map(c => c.charCodeAt(0)))
      : data;
    // Reset
    this.symbols.clear();
    this.nodeCount = 512;
    this.nyt = { symbol: -1, weight: 0, order: this.nodeCount--, parent: null, left: null, right: null };
    this.root = this.nyt;

    const bits: number[] = [];
    for (const b of bytes) bits.push(...this.encodeSymbol(b));
    return bits;
  }

  /** Get compression ratio estimate */
  compressionRatio(original: string): number {
    const originalBits = original.length * 8;
    const encoded = this.encode(original);
    return originalBits / encoded.length;
  }
}
