/**
 * AhoCorasickMulti - Aho-Corasick automaton for multi-pattern string matching.
 * Preprocesses a set of patterns into a trie with failure links.
 * Search: O(n + m) where n = text length, m = total matches.
 * Build: O(sum of pattern lengths * alphabet_size).
 */

interface Match {
  pattern: string;
  end: number; // 1-indexed end position in text
}

interface Node {
  children: Map<string, number>;
  fail: number;
  output: string[]; // patterns ending at this node
}

export class AhoCorasickMulti {
  private nodes: Node[];

  constructor(patterns: string[]) {
    this.nodes = [{ children: new Map(), fail: 0, output: [] }];
    for (const p of patterns) this.addPattern(p);
    this.buildFailLinks();
  }

  private addPattern(pattern: string): void {
    let cur = 0;
    for (const ch of pattern) {
      if (!this.nodes[cur].children.has(ch)) {
        this.nodes[cur].children.set(ch, this.nodes.length);
        this.nodes.push({ children: new Map(), fail: 0, output: [] });
      }
      cur = this.nodes[cur].children.get(ch)!;
    }
    this.nodes[cur].output.push(pattern);
  }

  private buildFailLinks(): void {
    const queue: number[] = [];
    // Root's children fail to root
    for (const [, child] of this.nodes[0].children) {
      this.nodes[child].fail = 0;
      queue.push(child);
    }
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      for (const [ch, child] of this.nodes[cur].children) {
        let fail = this.nodes[cur].fail;
        while (fail !== 0 && !this.nodes[fail].children.has(ch)) {
          fail = this.nodes[fail].fail;
        }
        const failState = this.nodes[fail].children.get(ch);
        this.nodes[child].fail = (failState !== undefined && failState !== child) ? failState : 0;
        // Merge output from fail link
        this.nodes[child].output.push(...this.nodes[this.nodes[child].fail].output);
        queue.push(child);
      }
    }
  }

  /** Search for all pattern occurrences in text */
  search(text: string): Match[] {
    const matches: Match[] = [];
    let cur = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      while (cur !== 0 && !this.nodes[cur].children.has(ch)) {
        cur = this.nodes[cur].fail;
      }
      if (this.nodes[cur].children.has(ch)) {
        cur = this.nodes[cur].children.get(ch)!;
      }
      for (const pattern of this.nodes[cur].output) {
        matches.push({ pattern, end: i + 1 });
      }
    }
    return matches;
  }
}
