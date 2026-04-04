/**
 * PalindromeAutomaton 回文自动机 (Eertree)
 * - 构建回文自动机，识别所有回文子串
 * - O(n)构建，O(n)枚举所有不同回文子串
 */

interface PANode {
  len: number;
  suffLink: number;
  edges: Map<string, number>;
}

export class PalindromeAutomaton {
  private nodes: PANode[] = [];
  private last = 1;
  private s = '';

  constructor() {
    // Node 0: root with len=-1 (imaginary)
    this.nodes.push({ len: -1, suffLink: 0, edges: new Map() });
    // Node 1: root with len=0 (empty palindrome)
    this.nodes.push({ len: 0, suffLink: 0, edges: new Map() });
  }

  private getSuffLink(v: number, i: number): number {
    while (i - this.nodes[v].len - 1 < 0 || this.s[i - this.nodes[v].len - 1] !== this.s[i]) {
      v = this.nodes[v].suffLink;
    }
    return v;
  }

  addChar(c: string): void {
    this.s += c;
    const i = this.s.length - 1;
    let cur = this.getSuffLink(this.last, i);
    if (!this.nodes[cur].edges.has(c)) {
      const newNode: PANode = {
        len: this.nodes[cur].len + 2,
        suffLink: 0,
        edges: new Map()
      };
      if (newNode.len === 1) {
        newNode.suffLink = 1;
      } else {
        const q = this.getSuffLink(this.nodes[cur].suffLink, i);
        newNode.suffLink = this.nodes[q].edges.get(c)!;
      }
      this.nodes.push(newNode);
      this.nodes[cur].edges.set(c, this.nodes.length - 1);
    }
    this.last = this.nodes[cur].edges.get(c)!;
  }

  // Returns count of distinct palindromic substrings
  distinctPalindromes(): number {
    return this.nodes.length - 2;
  }
}
