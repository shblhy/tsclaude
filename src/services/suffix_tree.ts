/**
 * Suffix Tree - compact trie of all suffixes for O(m) pattern matching.
 * Uses naive O(n^2) construction for simplicity.
 */
interface STNode {
  children: Map<string, STNode>;
  start: number;
  end: number;
  suffixIndex: number;
}

function makeSTNode(start: number, end: number, suffixIndex = -1): STNode {
  return { children: new Map(), start, end, suffixIndex };
}

export class SuffixTree {
  private text: string;
  private root: STNode;

  constructor(text: string) {
    this.text = text + '$';
    this.root = makeSTNode(-1, -1);
    this._build();
  }

  private _build(): void {
    const n = this.text.length;
    for (let i = 0; i < n; i++) {
      this._insertSuffix(i);
    }
  }

  private _insertSuffix(start: number): void {
    let node = this.root;
    let i = start;
    while (i < this.text.length) {
      const c = this.text[i];
      if (!node.children.has(c)) {
        const leaf = makeSTNode(i, this.text.length - 1, start);
        node.children.set(c, leaf);
        return;
      }
      const child = node.children.get(c)!;
      let j = child.start;
      while (j <= child.end && i < this.text.length && this.text[i] === this.text[j]) {
        i++; j++;
      }
      if (j > child.end) {
        node = child;
      } else {
        // Split
        const splitNode = makeSTNode(child.start, j - 1);
        node.children.set(c, splitNode);
        const newLeaf = makeSTNode(i, this.text.length - 1, start);
        splitNode.children.set(this.text[i], newLeaf);
        child.start = j;
        splitNode.children.set(this.text[j], child);
        return;
      }
    }
  }

  private _edgeLabel(node: STNode): string {
    return this.text.slice(node.start, node.end + 1);
  }

  contains(pattern: string): boolean {
    return this.search(pattern).length > 0;
  }

  search(pattern: string): number[] {
    let node = this.root;
    let i = 0;
    while (i < pattern.length) {
      const c = pattern[i];
      if (!node.children.has(c)) return [];
      const child = node.children.get(c)!;
      const edge = this._edgeLabel(child).replace(/\$$/, '');
      const len = Math.min(edge.length, pattern.length - i);
      if (pattern.slice(i, i + len) !== edge.slice(0, len)) return [];
      i += len;
      if (i < pattern.length) node = child;
      else {
        return this._collectLeaves(child);
      }
    }
    return this._collectLeaves(node);
  }

  private _collectLeaves(node: STNode): number[] {
    const result: number[] = [];
    if (node.suffixIndex >= 0) result.push(node.suffixIndex);
    for (const child of node.children.values()) {
      result.push(...this._collectLeaves(child));
    }
    return result;
  }

  longestRepeatedSubstring(): string {
    let best = '';
    const dfs = (node: STNode, depth: number): void => {
      if (node.children.size === 0) return;
      for (const child of node.children.values()) {
        const edgeLen = child.end - child.start + 1;
        const newDepth = depth + edgeLen;
        if (child.children.size > 0) {
          if (newDepth > best.length) {
            best = this.text.slice(0, child.end + 1).slice(child.end + 1 - newDepth);
          }
          dfs(child, newDepth);
        }
      }
    };
    dfs(this.root, 0);
    return best.replace(/\$$/, '');
  }
}
