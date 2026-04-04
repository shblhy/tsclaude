/**
 * Aho-Corasick DP (Forbidden Pattern Counting)
 * Counts strings of given length over a specified alphabet that avoid
 * all given forbidden patterns. Uses Aho-Corasick automaton + DP on states.
 *
 * Applications: DNA sequence design, password generation, text mining.
 * Time complexity: O(|patterns| * avg_len + L * |states| * |alphabet|)
 * where L is the string length.
 */

interface ACNode {
  children: Map<string, number>;
  fail: number;
  isEnd: boolean;
}

export class AhoCorasickDP {
  private nodes: ACNode[];
  private alphabet: string[];

  constructor(patterns: string[], alphabet: string) {
    this.alphabet = alphabet.split("");
    this.nodes = [{ children: new Map(), fail: 0, isEnd: false }];
    this.buildTrie(patterns);
    this.buildFailLinks();
  }

  private buildTrie(patterns: string[]): void {
    for (const pat of patterns) {
      let cur = 0;
      for (const ch of pat) {
        if (!this.nodes[cur].children.has(ch)) {
          this.nodes[cur].children.set(ch, this.nodes.length);
          this.nodes.push({ children: new Map(), fail: 0, isEnd: false });
        }
        cur = this.nodes[cur].children.get(ch)!;
      }
      this.nodes[cur].isEnd = true;
    }
  }

  private buildFailLinks(): void {
    const queue: number[] = [];

    // Initialize fail links for depth-1 nodes
    for (const [ch, child] of this.nodes[0].children) {
      this.nodes[child].fail = 0;
      queue.push(child);
    }

    while (queue.length > 0) {
      const v = queue.shift()!;
      // Propagate isEnd through fail links
      if (this.nodes[this.nodes[v].fail].isEnd) {
        this.nodes[v].isEnd = true;
      }

      for (const [ch, child] of this.nodes[v].children) {
        // Find fail link for child
        let fail = this.nodes[v].fail;
        while (fail !== 0 && !this.nodes[fail].children.has(ch)) {
          fail = this.nodes[fail].fail;
        }
        if (this.nodes[fail].children.has(ch) && this.nodes[fail].children.get(ch) !== child) {
          this.nodes[child].fail = this.nodes[fail].children.get(ch)!;
        } else {
          this.nodes[child].fail = 0;
        }
        queue.push(child);
      }
    }
  }

  /** Get transition from state `s` on character `ch` */
  private transition(s: number, ch: string): number {
    let cur = s;
    while (cur !== 0 && !this.nodes[cur].children.has(ch)) {
      cur = this.nodes[cur].fail;
    }
    if (this.nodes[cur].children.has(ch)) {
      return this.nodes[cur].children.get(ch)!;
    }
    return 0;
  }

  /**
   * Count strings of exactly `length` characters over the alphabet
   * that contain none of the forbidden patterns.
   */
  countStrings(length: number): number {
    const nStates = this.nodes.length;

    // dp[state] = number of strings of current length ending at `state`
    // Only non-forbidden states count
    let dp = new Array(nStates).fill(0);
    dp[0] = 1; // empty string at root

    for (let step = 0; step < length; step++) {
      const ndp = new Array(nStates).fill(0);
      for (let s = 0; s < nStates; s++) {
        if (dp[s] === 0) continue;
        if (this.nodes[s].isEnd) continue; // already failed

        for (const ch of this.alphabet) {
          const ns = this.transition(s, ch);
          if (!this.nodes[ns].isEnd) {
            ndp[ns] += dp[s];
          }
        }
      }
      dp = ndp;
    }

    return dp.reduce((a, b) => a + b, 0);
  }
}
