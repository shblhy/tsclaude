/**
 * AhoCorasick - Aho-Corasick 多模式字符串匹配算法
 *
 * 支持：
 * - O(n + m + k) 时间复杂度（n=文本长度, m=模式总长, k=匹配数）
 * - 同时搜索多个模式
 * - 失败链接（failure links）优化
 */

export interface Match {
  pattern: string;
  position: number; // start position in text
}

interface ACNode {
  children: Map<string, ACNode>;
  fail: ACNode | null;
  output: string[];
}

function createNode(): ACNode {
  return { children: new Map(), fail: null, output: [] };
}

export class AhoCorasick {
  private root: ACNode;

  constructor(patterns: string[]) {
    this.root = createNode();
    this.buildTrie(patterns);
    this.buildFailLinks();
  }

  private buildTrie(patterns: string[]): void {
    for (const pattern of patterns) {
      let node = this.root;
      for (const ch of pattern) {
        if (!node.children.has(ch)) {
          node.children.set(ch, createNode());
        }
        node = node.children.get(ch)!;
      }
      node.output.push(pattern);
    }
  }

  private buildFailLinks(): void {
    const queue: ACNode[] = [];
    // Root's children fail to root
    for (const child of this.root.children.values()) {
      child.fail = this.root;
      queue.push(child);
    }
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const [ch, child] of curr.children) {
        let fail = curr.fail;
        while (fail && !fail.children.has(ch)) {
          fail = fail.fail;
        }
        child.fail = (fail ? fail.children.get(ch) : null) ?? this.root;
        if (child.fail === child) child.fail = this.root;
        // Merge output
        child.output = [...child.output, ...child.fail.output];
        queue.push(child);
      }
    }
  }

  /** 在文本中搜索所有模式的出现 */
  search(text: string): Match[] {
    const matches: Match[] = [];
    let curr = this.root;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      while (curr !== this.root && !curr.children.has(ch)) {
        curr = curr.fail!;
      }
      if (curr.children.has(ch)) {
        curr = curr.children.get(ch)!;
      }
      for (const pattern of curr.output) {
        matches.push({ pattern, position: i - pattern.length + 1 });
      }
    }
    return matches;
  }
}
