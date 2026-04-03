/**
 * TrieAutocomplete
 *
 * 对应 Claude Code 命令补全能力的前缀树自动补全实现。
 * 支持单词插入、删除、精确搜索、前缀匹配和带限制的建议列表。
 */

class TrieNode {
  children = new Map<string, TrieNode>();
  isEnd = false;
}

export class TrieAutocomplete {
  private readonly root = new TrieNode();
  private _size = 0;

  insert(word: string): void {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, new TrieNode());
      }
      node = node.children.get(ch)!;
    }
    if (!node.isEnd) {
      node.isEnd = true;
      this._size++;
    }
  }

  search(word: string): boolean {
    const node = this.findNode(word);
    return node !== null && node.isEnd;
  }

  startsWith(prefix: string): boolean {
    return this.findNode(prefix) !== null;
  }

  delete(word: string): void {
    this.deleteHelper(this.root, word, 0);
  }

  getSuggestions(prefix: string, limit = Infinity): string[] {
    const node = this.findNode(prefix);
    if (!node) return [];
    const results: string[] = [];
    this.collect(node, prefix, results, limit);
    return results;
  }

  get size(): number {
    return this._size;
  }

  private findNode(prefix: string): TrieNode | null {
    let node = this.root;
    for (const ch of prefix) {
      if (!node.children.has(ch)) return null;
      node = node.children.get(ch)!;
    }
    return node;
  }

  private collect(node: TrieNode, current: string, results: string[], limit: number): void {
    if (results.length >= limit) return;
    if (node.isEnd) results.push(current);
    for (const [ch, child] of node.children) {
      if (results.length >= limit) return;
      this.collect(child, current + ch, results, limit);
    }
  }

  private deleteHelper(node: TrieNode, word: string, depth: number): boolean {
    if (depth === word.length) {
      if (!node.isEnd) return false;
      node.isEnd = false;
      this._size--;
      return node.children.size === 0;
    }
    const ch = word[depth]!;
    const child = node.children.get(ch);
    if (!child) return false;
    const shouldDelete = this.deleteHelper(child, word, depth + 1);
    if (shouldDelete) node.children.delete(ch);
    return !node.isEnd && node.children.size === 0;
  }
}
