// Link-Cut Tree (Sleator-Tarjan) with path sum queries
// Uses splay trees on preferred paths

interface LCTNode {
  ch: [number, number]; // children
  p: number;            // parent
  val: number;
  sum: number;
  rev: boolean;
  isRoot: boolean;
}

export class LinkCutTree {
  private t: LCTNode[];
  private n: number;

  constructor(n: number, vals?: number[]) {
    this.n = n;
    this.t = Array.from({ length: n + 1 }, (_, i) => ({
      ch: [0, 0] as [number, number],
      p: 0,
      val: i === 0 ? 0 : (vals ? (vals[i - 1] ?? 0) : 0),
      sum: i === 0 ? 0 : (vals ? (vals[i - 1] ?? 0) : 0),
      rev: false,
      isRoot: true,
    }));
  }

  private push(x: number): void {
    if (this.t[x].rev) {
      this.flip(this.t[x].ch[0]);
      this.flip(this.t[x].ch[1]);
      this.t[x].rev = false;
    }
  }

  private flip(x: number): void {
    if (!x) return;
    [this.t[x].ch[0], this.t[x].ch[1]] = [this.t[x].ch[1], this.t[x].ch[0]];
    this.t[x].rev = !this.t[x].rev;
  }

  private pull(x: number): void {
    this.t[x].sum = this.t[x].val + this.t[this.t[x].ch[0]].sum + this.t[this.t[x].ch[1]].sum;
  }

  private isRoot(x: number): boolean {
    const p = this.t[x].p;
    return p === 0 || (this.t[p].ch[0] !== x && this.t[p].ch[1] !== x);
  }

  private rotate(x: number): void {
    const y = this.t[x].p, z = this.t[y].p;
    const k = this.t[y].ch[1] === x ? 1 : 0;
    if (!this.isRoot(y)) {
      this.t[z].ch[this.t[z].ch[1] === y ? 1 : 0] = x;
    }
    this.t[x].p = z;
    this.t[y].ch[k] = this.t[x].ch[k ^ 1];
    if (this.t[x].ch[k ^ 1]) this.t[this.t[x].ch[k ^ 1]].p = y;
    this.t[x].ch[k ^ 1] = y;
    this.t[y].p = x;
    this.pull(y);
    this.pull(x);
  }

  private splay(x: number): void {
    const stk: number[] = [];
    let u = x;
    stk.push(u);
    while (!this.isRoot(u)) { u = this.t[u].p; stk.push(u); }
    while (stk.length) this.push(stk.pop()!);
    while (!this.isRoot(x)) {
      const y = this.t[x].p;
      if (!this.isRoot(y)) {
        const z = this.t[y].p;
        const kx = this.t[y].ch[1] === x;
        const ky = this.t[z].ch[1] === y;
        if (kx === ky) this.rotate(y); else this.rotate(x);
      }
      this.rotate(x);
    }
  }

  private access(x: number): number {
    let last = 0;
    for (let y = x; y; y = this.t[y].p) {
      this.splay(y);
      this.t[y].ch[1] = last;
      this.pull(y);
      last = y;
    }
    this.splay(x);
    return last;
  }

  private makeRoot(x: number): void {
    this.access(x);
    this.flip(x);
  }

  private findRoot(x: number): number {
    this.access(x);
    this.push(x);
    while (this.t[x].ch[0]) { x = this.t[x].ch[0]; this.push(x); }
    this.splay(x);
    return x;
  }

  link(u: number, v: number): void {
    u++; v++;
    this.makeRoot(u);
    if (this.findRoot(v) !== u) {
      this.t[u].p = v;
    }
  }

  cut(u: number, v: number): void {
    u++; v++;
    this.makeRoot(u);
    this.access(v);
    if (this.t[v].ch[0] === u && !this.t[u].ch[1]) {
      this.t[v].ch[0] = 0;
      this.t[u].p = 0;
      this.pull(v);
    }
  }

  connected(u: number, v: number): boolean {
    u++; v++;
    this.makeRoot(u);
    return this.findRoot(v) === u;
  }

  update(u: number, val: number): void {
    u++;
    this.splay(u);
    this.t[u].val = val;
    this.pull(u);
  }

  pathSum(u: number, v: number): number {
    u++; v++;
    this.makeRoot(u);
    this.access(v);
    return this.t[v].sum;
  }
}
