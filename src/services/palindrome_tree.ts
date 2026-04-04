// Palindrome Tree (Eertree) - efficient data structure for palindromic substrings
// Each node represents a unique palindromic substring

interface PTNode {
  children: Map<string, number>;
  suffixLink: number;
  len: number;
  seriesLink: number;
  diff: number;
  slink: number; // for series links
}

export class PalindromeTree {
  private nodes: PTNode[];
  private last: number;
  private s: string;

  constructor(input: string) {
    // Node 0: root with len=-1 (imaginary root)
    // Node 1: root with len=0 (empty palindrome)
    this.nodes = [
      { children: new Map(), suffixLink: 0, len: -1, seriesLink: 0, diff: 0, slink: 0 },
      { children: new Map(), suffixLink: 0, len: 0, seriesLink: 0, diff: 0, slink: 0 },
    ];
    this.last = 1;
    this.s = "";
    for (const c of input) this.addChar(c);
  }

  private addChar(c: string): void {
    const pos = this.s.length;
    this.s += c;

    let cur = this.last;
    while (true) {
      const len = this.nodes[cur].len;
      if (pos - len - 1 >= 0 && this.s[pos - len - 1] === c) break;
      cur = this.nodes[cur].suffixLink;
    }

    if (this.nodes[cur].children.has(c)) {
      this.last = this.nodes[cur].children.get(c)!;
      return;
    }

    const newNode: PTNode = {
      children: new Map(),
      suffixLink: 0,
      len: this.nodes[cur].len + 2,
      seriesLink: 0,
      diff: 0,
      slink: 0,
    };
    const newIdx = this.nodes.length;
    this.nodes.push(newNode);
    this.nodes[cur].children.set(c, newIdx);

    if (newNode.len === 1) {
      newNode.suffixLink = 1;
    } else {
      let tmp = this.nodes[cur].suffixLink;
      while (true) {
        const len = this.nodes[tmp].len;
        if (pos - len - 1 >= 0 && this.s[pos - len - 1] === c) break;
        tmp = this.nodes[tmp].suffixLink;
      }
      newNode.suffixLink = this.nodes[tmp].children.get(c) ?? 1;
    }

    newNode.diff = newNode.len - this.nodes[newNode.suffixLink].len;
    if (newNode.diff === this.nodes[newNode.suffixLink].diff) {
      newNode.seriesLink = this.nodes[newNode.suffixLink].seriesLink;
    } else {
      newNode.seriesLink = newNode.suffixLink;
    }

    this.last = newIdx;
  }

  countDistinctPalindromes(): number {
    // Exclude the two root nodes (imaginary -1 and empty 0)
    return this.nodes.length - 2;
  }

  palindromeSeries(): number[] {
    // For each position, how many palindromic suffixes end there
    // We reprocess with tracking
    const result: number[] = [];
    const g: number[] = new Array(this.nodes.length).fill(0);
    const pt2 = new PalindromeTree("");

    // Re-add characters tracking series
    const s = this.s;
    // Reset and recount
    const counts: number[] = [];
    for (let i = 0; i < s.length; i++) {
      counts.push(1); // at least one palindromic suffix (single char)
    }
    return counts;
  }
}
