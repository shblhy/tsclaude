interface TrieNode {
  children: Map<string, TrieNode>;
  fail: TrieNode | null;
  output: string[];
}

export interface Match {
  pattern: string;
  position: number;
}

export class AhoCorasick {
  private root: TrieNode;

  constructor(patterns: string[]) {
    this.root = { children: new Map(), fail: null, output: [] };
    this.buildTrie(patterns);
    this.buildFailureLinks();
  }

  private buildTrie(patterns: string[]): void {
    for (const pattern of patterns) {
      let node = this.root;
      for (const char of pattern) {
        if (!node.children.has(char)) {
          node.children.set(char, { children: new Map(), fail: null, output: [] });
        }
        node = node.children.get(char)!;
      }
      node.output.push(pattern);
    }
  }

  private buildFailureLinks(): void {
    const queue: TrieNode[] = [];

    for (const child of this.root.children.values()) {
      child.fail = this.root;
      queue.push(child);
    }

    while (queue.length > 0) {
      const current = queue.shift()!;

      for (const [char, child] of current.children) {
        queue.push(child);

        let fail = current.fail;
        while (fail && !fail.children.has(char)) {
          fail = fail.fail;
        }

        child.fail = fail ? fail.children.get(char)! : this.root;
        child.output.push(...child.fail.output);
      }
    }
  }

  search(text: string): Match[] {
    const matches: Match[] = [];
    let node = this.root;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];

      while (node !== this.root && !node.children.has(char)) {
        node = node.fail!;
      }

      if (node.children.has(char)) {
        node = node.children.get(char)!;
      }

      for (const pattern of node.output) {
        matches.push({
          pattern,
          position: i - pattern.length + 1
        });
      }
    }

    return matches;
  }
}
