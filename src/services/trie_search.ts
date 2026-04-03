/**
 * TrieSearch - 前缀树搜索
 *
 * 基于 Trie（字典树）的字符串前缀搜索数据结构，支持：
 * - insert / contains / delete
 * - startsWith 前缀检查
 * - autocomplete 前缀补全
 */

interface TrieNode {
  children: Map<string, TrieNode>;
  isEnd: boolean;
}

function createNode(): TrieNode {
  return { children: new Map(), isEnd: false };
}

export class TrieSearch {
  private root: TrieNode = createNode();
  private _size = 0;

  /** 插入单词 */
  insert(word: string): void {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, createNode());
      }
      node = node.children.get(ch)!;
    }
    if (!node.isEnd) {
      node.isEnd = true;
      this._size++;
    }
  }

  /** 检查单词是否完整存在 */
  contains(word: string): boolean {
    const node = this.findNode(word);
    return node !== null && node.isEnd;
  }

  /** 检查是否存在以 prefix 开头的单词 */
  startsWith(prefix: string): boolean {
    return this.findNode(prefix) !== null;
  }

  /** 返回以 prefix 开头的所有单词，可限制最大数量 */
  autocomplete(prefix: string, maxResults = Infinity): string[] {
    const node = this.findNode(prefix);
    if (!node) return [];

    const results: string[] = [];
    this.dfs(node, prefix, results, maxResults);
    return results;
  }

  /** 删除单词，返回是否成功 */
  delete(word: string): boolean {
    return this.deleteHelper(this.root, word, 0);
  }

  /** 已插入的唯一单词数量 */
  size(): number {
    return this._size;
  }

  private findNode(prefix: string): TrieNode | null {
    let node: TrieNode = this.root;
    for (const ch of prefix) {
      if (!node.children.has(ch)) return null;
      node = node.children.get(ch)!;
    }
    return node;
  }

  private dfs(
    node: TrieNode,
    current: string,
    results: string[],
    max: number
  ): void {
    if (results.length >= max) return;
    if (node.isEnd) {
      results.push(current);
    }
    for (const [ch, child] of node.children) {
      if (results.length >= max) return;
      this.dfs(child, current + ch, results, max);
    }
  }

  private deleteHelper(node: TrieNode, word: string, depth: number): boolean {
    if (depth === word.length) {
      if (!node.isEnd) return false;
      node.isEnd = false;
      this._size--;
      return true;
    }
    const ch = word[depth];
    const child = node.children.get(ch);
    if (!child) return false;
    const deleted = this.deleteHelper(child, word, depth + 1);
    // 如果子节点变为空节点（无子且非词末），清理它
    if (deleted && child.children.size === 0 && !child.isEnd) {
      node.children.delete(ch);
    }
    return deleted;
  }
}
