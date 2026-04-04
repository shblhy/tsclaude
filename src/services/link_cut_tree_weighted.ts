/**
 * Weighted Link-Cut Tree
 * Dynamic tree data structure supporting link, cut, and path queries with edge weights.
 * Edge weights are stored at "virtual nodes" between each pair of connected vertices.
 * Supports O(log n) amortized operations.
 */

interface LCTNode {
  ch: [number, number]; // children [left, right] in splay tree
  p: number; // parent
  rev: boolean; // lazy reverse flag
  val: number; // node value (edge weight for virtual edge nodes)
  sum: number; // splay subtree sum
  max: number; // splay subtree max
  isRoot: boolean; // whether this node is the root of its splay tree
}

export class LinkCutTreeWeighted {
  private nodes: LCTNode[];
  private edgeMap: Map<string, number>;
  private nextVNode: number;

  constructor(n: number) {
    // Allocate space: real nodes 1..n, virtual edge nodes starting at n+1
    const maxNodes = n + n * n + 10;
    this.nodes = Array.from({ length: maxNodes }, () => ({
      ch: [0, 0] as [number, number],
      p: 0,
      rev: false,
      val: 0,
      sum: 0,
      max: 0,
      isRoot: true,
    }));
    this.nodes[0].max = -Infinity;
    this.edgeMap = new Map();
    this.nextVNode = n + 1;
  }

  private allocVNode(weight: number): number {
    const id = this.nextVNode++;
    this.nodes[id] = {
      ch: [0, 0],
      p: 0,
      rev: false,
      val: weight,
      sum: weight,
      max: weight,
      isRoot: true,
    };
    return id;
  }

  private pushUp(x: number): void {
    const nd = this.nodes[x];
    const l = nd.ch[0];
    const r = nd.ch[1];
    nd.sum =
      this.nodes[l].sum +
      nd.val +
      this.nodes[r].sum;
    nd.max = Math.max(
      this.nodes[l].max,
      nd.val,
      this.nodes[r].max
    );
  }

  private applyFlip(x: number): void {
    if (!x) return;
    const nd = this.nodes[x];
    [nd.ch[0], nd.ch[1]] = [nd.ch[1], nd.ch[0]];
    nd.rev = !nd.rev;
  }

  private pushDown(x: number): void {
    if (this.nodes[x].rev) {
      this.applyFlip(this.nodes[x].ch[0]);
      this.applyFlip(this.nodes[x].ch[1]);
      this.nodes[x].rev = false;
    }
  }

  // Collect ancestors for pushDown (iterative)
  private pushAll(x: number): void {
    const stk: number[] = [];
    let cur = x;
    while (!this.nodes[cur].isRoot) {
      stk.push(cur);
      cur = this.nodes[cur].p;
    }
    stk.push(cur);
    while (stk.length > 0) {
      this.pushDown(stk.pop()!);
    }
  }

  private isLeftChild(x: number): boolean {
    return this.nodes[this.nodes[x].p].ch[0] === x;
  }

  private rotate(x: number): void {
    const y = this.nodes[x].p;
    const z = this.nodes[y].p;
    const k = this.isLeftChild(x) ? 0 : 1;
    const w = this.nodes[x].ch[k ^ 1];

    if (!this.nodes[y].isRoot) {
      const yIsLeft = this.nodes[z].ch[0] === y;
      this.nodes[z].ch[yIsLeft ? 0 : 1] = x;
    }
    this.nodes[x].ch[k ^ 1] = y;
    this.nodes[y].ch[k] = w;
    if (w) this.nodes[w].p = y;
    this.nodes[y].p = x;
    this.nodes[x].p = z;
    this.nodes[x].isRoot = this.nodes[y].isRoot;
    this.nodes[y].isRoot = false;
    this.pushUp(y);
    this.pushUp(x);
  }

  private splay(x: number): void {
    this.pushAll(x);
    while (!this.nodes[x].isRoot) {
      const y = this.nodes[x].p;
      if (!this.nodes[y].isRoot) {
        const z = this.nodes[y].p;
        if ((this.nodes[z].ch[0] === y) === (this.nodes[y].ch[0] === x)) {
          this.rotate(y);
        } else {
          this.rotate(x);
        }
      }
      this.rotate(x);
    }
  }

  private access(x: number): number {
    let last = 0;
    for (let y = x; y; y = this.nodes[y].p) {
      this.splay(y);
      // Detach current right child (make it preferred path)
      if (this.nodes[y].ch[1]) {
        this.nodes[this.nodes[y].ch[1]].isRoot = true;
      }
      // Attach last as new right child
      this.nodes[y].ch[1] = last;
      if (last) {
        this.nodes[last].isRoot = false;
      }
      this.pushUp(y);
      last = y;
    }
    this.splay(x);
    return last;
  }

  private makeRoot(x: number): void {
    this.access(x);
    this.applyFlip(x);
  }

  private findRoot(x: number): number {
    this.access(x);
    let cur = x;
    while (this.nodes[cur].ch[0]) {
      this.pushDown(cur);
      cur = this.nodes[cur].ch[0];
    }
    this.splay(cur);
    return cur;
  }

  private getKey(u: number, v: number): string {
    return u < v ? `${u}-${v}` : `${v}-${u}`;
  }

  /** Link nodes u and v with given edge weight (0-based) */
  link(u: number, v: number, weight: number): void {
    const iu = u + 1; // 1-based internal
    const iv = v + 1;
    const vn = this.allocVNode(weight);
    this.edgeMap.set(this.getKey(u, v), vn);

    // Make iu root, link iu -> vn
    this.makeRoot(iu);
    this.nodes[iu].p = vn;
    // Make vn root, link vn -> iv
    this.makeRoot(vn);
    this.nodes[vn].p = iv;
  }

  /** Cut the edge between u and v (0-based) */
  cut(u: number, v: number): void {
    const key = this.getKey(u, v);
    const vn = this.edgeMap.get(key);
    if (vn === undefined) return;
    this.edgeMap.delete(key);

    const iu = u + 1;
    const iv = v + 1;

    // Separate: iu -- vn
    this.makeRoot(iu);
    this.access(vn);
    this.nodes[vn].ch[0] = 0;
    this.nodes[iu].p = 0;
    this.nodes[iu].isRoot = true;
    this.pushUp(vn);

    // Separate: vn -- iv
    this.makeRoot(vn);
    this.access(iv);
    this.nodes[iv].ch[0] = 0;
    this.nodes[vn].p = 0;
    this.nodes[vn].isRoot = true;
    this.pushUp(iv);
  }

  /** Update the weight of edge (u, v) (0-based) */
  updateEdge(u: number, v: number, newWeight: number): void {
    const key = this.getKey(u, v);
    const vn = this.edgeMap.get(key);
    if (vn === undefined) return;
    this.splay(vn);
    this.nodes[vn].val = newWeight;
    this.pushUp(vn);
  }

  /** Query sum of edge weights on path from u to v (0-based) */
  pathSum(u: number, v: number): number {
    const iu = u + 1;
    const iv = v + 1;
    this.makeRoot(iu);
    this.access(iv);
    return this.nodes[iv].sum;
  }

  /** Query max edge weight on path from u to v (0-based) */
  pathMax(u: number, v: number): number {
    const iu = u + 1;
    const iv = v + 1;
    this.makeRoot(iu);
    this.access(iv);
    return this.nodes[iv].max;
  }

  /** Check if u and v are connected (0-based) */
  connected(u: number, v: number): boolean {
    const iu = u + 1;
    const iv = v + 1;
    this.makeRoot(iu);
    return this.findRoot(iv) === iu;
  }
}
