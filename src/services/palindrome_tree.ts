/**
 * Palindrome Tree (Eertree) data structure.
 * Maintains all distinct palindromic substrings efficiently.
 * Time: O(n * alphabet), Space: O(n * alphabet)
 */

interface PTNode {
  len: number;
  suffLink: number;
  children: Map<string, number>;
  occurrences: number;
  str: string;
}

export class PalindromeTree {
  private nodes: PTNode[] = [];
  private s: string = '';
  private last: number = 0;

  constructor() {
    // Node 0: root for odd palindromes (imaginary root, len = -1)
    this.nodes.push({ len: -1, suffLink: 0, children: new Map(), occurrences: 0, str: '' });
    // Node 1: root for even palindromes (empty string, len = 0)
    this.nodes.push({ len: 0, suffLink: 0, children: new Map(), occurrences: 0, str: '' });
    this.last = 1;
  }

  private getSuffLink(v: number, i: number): number {
    while (true) {
      const start = i - this.nodes[v].len - 1;
      if (start >= 0 && this.s[start] === this.s[i]) return v;
      v = this.nodes[v].suffLink;
    }
  }

  addChar(c: string): void {
    this.s += c;
    const i = this.s.length - 1;
    let cur = this.getSuffLink(this.last, i);
    const ch = this.s[i];
    if (!this.nodes[cur].children.has(ch)) {
      const newLen = this.nodes[cur].len + 2;
      let suffLink: number;
      if (newLen === 1) {
        suffLink = 1; // single char palindrome, suffix link to even root
      } else {
        const tmp = this.getSuffLink(this.nodes[cur].suffLink, i);
        suffLink = this.nodes[tmp].children.get(ch) ?? 1;
      }
      this.nodes.push({ len: newLen, suffLink, children: new Map(), occurrences: 0, str: ch + this.nodes[cur].str + ch });
      this.nodes[cur].children.set(ch, this.nodes.length - 1);
    }
    this.last = this.nodes[cur].children.get(ch)!;
    this.nodes[this.last].occurrences++;
  }

  distinctCount(): number {
    // Number of real nodes (exclude root 0 and root 1)
    return this.nodes.length - 2;
  }

  totalCount(): number {
    // Sum of occurrences propagated from longest suffix link
    // Propagate occurrences from longest to shortest
    const occ = this.nodes.map(n => n.occurrences);
    for (let i = this.nodes.length - 1; i >= 2; i--) {
      occ[this.nodes[i].suffLink] += occ[i];
    }
    let total = 0;
    for (let i = 2; i < this.nodes.length; i++) {
      total += occ[i];
    }
    return total;
  }

  getPalindromes(): string[] {
    return this.nodes.slice(2).map(n => n.str);
  }
}
