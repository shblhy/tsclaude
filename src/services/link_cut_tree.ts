/**
 * LinkCutTree 动态树 (Link-Cut Tree)
 * - 支持动态链接、切断、路径查询
 * - 基于Splay树的均摊O(log n)操作
 */

interface LCTNode {
  ch: [number, number];
  p: number;
  rev: boolean;
  size: number;
  val: number;
  sum: number;
}

export class LinkCutTree {
  private nodes: LCTNode[];

  constructor(n: number) {
    this.nodes = Array.from({ length: n + 1 }, (_, i) => ({
      ch: [0, 0], p: 0, rev: false, size: i > 0 ? 1 : 0, val: 0, sum: 0
    }));
  }

  private isRoot(x: number): boolean {
    const { p } = this.nodes[x];
    return this.nodes[p].ch[0] !== x && this.nodes[p].ch[1] !== x;
  }

  private push(x: number): void {
    if (!this.nodes[x].rev) return;
    const [l, r] = this.nodes[x].ch;
    if (l) { this.nodes[l].rev = !this.nodes[l].rev; [this.nodes[l].ch[0], this.nodes[l].ch[1]] = [this.nodes[l].ch[1], this.nodes[l].ch[0]]; }
    if (r) { this.nodes[r].rev = !this.nodes[r].rev; [this.nodes[r].ch[0], this.nodes[r].ch[1]] = [this.nodes[r].ch[1], this.nodes[r].ch[0]]; }
    this.nodes[x].rev = false;
  }

  private rotate(x: number): void {
    const y = this.nodes[x].p, z = this.nodes[y].p;
    const k = this.nodes[y].ch[1] === x ? 1 : 0;
    const w = this.nodes[x].ch[1 - k];
    if (!this.isRoot(y)) this.nodes[z].ch[this.nodes[z].ch[1] === y ? 1 : 0] = x;
    this.nodes[x].ch[1 - k] = y;
    this.nodes[y].ch[k] = w;
    if (w) this.nodes[w].p = y;
    this.nodes[y].p = x;
    this.nodes[x].p = z;
  }

  private splay(x: number): void {
    const stk: number[] = [];
    let v = x;
    stk.push(v);
    while (!this.isRoot(v)) { stk.push(v = this.nodes[v].p); }
    while (stk.length) this.push(stk.pop()!);
    while (!this.isRoot(x)) {
      const y = this.nodes[x].p;
      if (!this.isRoot(y)) {
        const z = this.nodes[y].p;
        if ((this.nodes[z].ch[1] === y) === (this.nodes[y].ch[1] === x)) this.rotate(y);
        else this.rotate(x);
      }
      this.rotate(x);
    }
  }

  access(x: number): void {
    let last = 0;
    for (let y = x; y; y = this.nodes[y].p) {
      this.splay(y);
      this.nodes[y].ch[1] = last;
      last = y;
    }
    this.splay(x);
  }

  makeRoot(x: number): void {
    this.access(x);
    this.nodes[x].rev = !this.nodes[x].rev;
    [this.nodes[x].ch[0], this.nodes[x].ch[1]] = [this.nodes[x].ch[1], this.nodes[x].ch[0]];
  }

  link(x: number, y: number): void {
    this.makeRoot(x);
    this.nodes[x].p = y;
  }

  cut(x: number, y: number): void {
    this.makeRoot(x);
    this.access(y);
    this.nodes[y].ch[0] = 0;
    this.nodes[x].p = 0;
  }

  connected(x: number, y: number): boolean {
    this.makeRoot(x);
    this.access(y);
    return this.nodes[x].p !== 0 || x === y;
  }
}
