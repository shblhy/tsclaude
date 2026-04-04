/**
 * Palindromic Tree (Eertree) - a data structure that represents all distinct
 * palindromic substrings of a string in O(n) time and space.
 */

interface PTNode {
  len: number;
  suffLink: number;
  edges: Map<string, number>;
  count: number;
}

export class PalindromicTree {
  private nodes: PTNode[];
  private s: string[];
  private last: number;

  constructor(str?: string) {
    // Node 0: root with len=-1 (imaginary root)
    // Node 1: root with len=0 (empty palindrome)
    this.nodes = [
      { len: -1, suffLink: 0, edges: new Map(), count: 0 }, // odd root
      { len: 0, suffLink: 0, edges: new Map(), count: 0 },  // even root
    ];
    this.s = ["#"]; // sentinel
    this.last = 1;

    if (str) {
      for (const c of str) this.addChar(c);
    }
  }

  addChar(c: string): void {
    this.s.push(c);
    const pos = this.s.length - 1;
    let cur = this.last;

    while (true) {
      const curLen = this.nodes[cur].len;
      if (pos - curLen - 1 >= 0 && this.s[pos - curLen - 1] === c) break;
      cur = this.nodes[cur].suffLink;
    }

    if (this.nodes[cur].edges.has(c)) {
      this.last = this.nodes[cur].edges.get(c)!;
      this.nodes[this.last].count++;
      return;
    }

    const newNode = this.nodes.length;
    const newLen = this.nodes[cur].len + 2;
    let suffLink = 1;

    if (newLen === 1) {
      suffLink = 1;
    } else {
      let tmp = this.nodes[cur].suffLink;
      while (true) {
        const tmpLen = this.nodes[tmp].len;
        if (pos - tmpLen - 1 >= 0 && this.s[pos - tmpLen - 1] === c) break;
        tmp = this.nodes[tmp].suffLink;
      }
      suffLink = this.nodes[tmp].edges.get(c) ?? 1;
    }

    this.nodes.push({ len: newLen, suffLink, edges: new Map(), count: 1 });
    this.nodes[cur].edges.set(c, newNode);
    this.last = newNode;
  }

  countDistinct(): number {
    // All nodes except the two roots (0 and 1)
    return this.nodes.length - 2;
  }

  getCounts(): Map<string, number> {
    // Propagate counts through suffix links
    const counts = new Map<string, number>();
    // Collect palindromic substrings
    for (let i = this.nodes.length - 1; i >= 2; i--) {
      const node = this.nodes[i];
      this.nodes[node.suffLink].count += node.count;
    }
    for (let i = 2; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      const pal = this.getPalindromeAt(i);
      if (pal) counts.set(pal, node.count);
    }
    return counts;
  }

  private getPalindromeAt(nodeIdx: number): string | null {
    const len = this.nodes[nodeIdx].len;
    if (len <= 0) return null;
    // Find occurrence by searching s
    for (let i = 1; i < this.s.length; i++) {
      if (i - len >= 0) {
        const sub = this.s.slice(i - len + 1, i + 1).join("");
        if (sub.length === len) return sub;
      }
    }
    return null;
  }
}
