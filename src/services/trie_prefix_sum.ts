/**
 * TriePrefixSum 字典树前缀计数
 * - 在Trie中统计每个前缀出现次数
 * - 支持前缀频率查询和词频统计
 */

interface TrieNode {
  children: Map<string, TrieNode>;
  count: number;
  wordCount: number;
}

export class TriePrefixSum {
  private root: TrieNode = { children: new Map(), count: 0, wordCount: 0 };

  insert(word: string): void {
    let node = this.root;
    for (const c of word) {
      if (!node.children.has(c)) {
        node.children.set(c, { children: new Map(), count: 0, wordCount: 0 });
      }
      node = node.children.get(c)!;
      node.count++;
    }
    node.wordCount++;
  }

  // Count strings with given prefix
  countWithPrefix(prefix: string): number {
    let node = this.root;
    for (const c of prefix) {
      if (!node.children.has(c)) return 0;
      node = node.children.get(c)!;
    }
    return node.count;
  }

  // Count exact word occurrences
  countWord(word: string): number {
    let node = this.root;
    for (const c of word) {
      if (!node.children.has(c)) return 0;
      node = node.children.get(c)!;
    }
    return node.wordCount;
  }

  // Sum of all prefix counts (total characters inserted along paths)
  totalInsertions(): number {
    return this.root.children.size > 0
      ? Array.from(this.root.children.values()).reduce((s, n) => s + n.count, 0)
      : 0;
  }
}
