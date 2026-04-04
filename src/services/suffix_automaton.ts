/**
 * SuffixAutomaton 后缀自动机 (SAM)
 * - 识别所有子串，支持子串计数
 * - O(n)构建，O(n)空间
 */

interface SAMNode {
  len: number;
  link: number;
  next: Map<string, number>;
  cnt: number;
}

export class SuffixAutomaton {
  private nodes: SAMNode[] = [];
  private last = 0;

  constructor() {
    this.nodes.push({ len: 0, link: -1, next: new Map(), cnt: 0 });
  }

  addChar(c: string): void {
    const cur = this.nodes.length;
    this.nodes.push({ len: this.nodes[this.last].len + 1, link: -1, next: new Map(), cnt: 1 });
    let p = this.last;
    while (p !== -1 && !this.nodes[p].next.has(c)) {
      this.nodes[p].next.set(c, cur);
      p = this.nodes[p].link;
    }
    if (p === -1) {
      this.nodes[cur].link = 0;
    } else {
      const q = this.nodes[p].next.get(c)!;
      if (this.nodes[p].len + 1 === this.nodes[q].len) {
        this.nodes[cur].link = q;
      } else {
        const clone = this.nodes.length;
        this.nodes.push({
          len: this.nodes[p].len + 1,
          link: this.nodes[q].link,
          next: new Map(this.nodes[q].next),
          cnt: 0
        });
        while (p !== -1 && this.nodes[p].next.get(c) === q) {
          this.nodes[p].next.set(c, clone);
          p = this.nodes[p].link;
        }
        this.nodes[q].link = clone;
        this.nodes[cur].link = clone;
      }
    }
    this.last = cur;
  }

  // Count of distinct substrings
  countDistinctSubstrings(): number {
    return this.nodes.reduce((s, n) => {
      if (n.link === -1) return s;
      return s + n.len - this.nodes[n.link].len;
    }, 0);
  }

  // Check if pattern is a substring
  contains(pattern: string): boolean {
    let cur = 0;
    for (const c of pattern) {
      const next = this.nodes[cur].next.get(c);
      if (next === undefined) return false;
      cur = next;
    }
    return true;
  }
}
