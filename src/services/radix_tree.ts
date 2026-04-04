/**
 * RadixTree (Patricia Tree / Compressed Trie).
 * Each edge stores a string rather than a single character,
 * reducing memory usage for sparse tries.
 */

interface RadixNode {
  children: Map<string, RadixNode>;
  isEnd: boolean;
}

function makeNode(): RadixNode {
  return { children: new Map(), isEnd: false };
}

export class RadixTree {
  private root: RadixNode = makeNode();
  private _size = 0;

  /** Insert a string into the radix tree. */
  insert(word: string): void {
    this._insertAt(this.root, word);
  }

  private _insertAt(node: RadixNode, remaining: string): void {
    if (remaining === '') {
      if (!node.isEnd) {
        node.isEnd = true;
        this._size++;
      }
      return;
    }
    const firstChar = remaining[0];
    // Find a child edge that starts with firstChar
    for (const [edge, child] of node.children) {
      const commonLen = commonPrefixLength(edge, remaining);
      if (commonLen === 0) continue;
      if (commonLen === edge.length) {
        // Full edge match, recurse with remainder
        this._insertAt(child, remaining.slice(commonLen));
        return;
      }
      // Partial match: split the edge
      const prefix = edge.slice(0, commonLen);
      const edgeSuffix = edge.slice(commonLen);
      const wordSuffix = remaining.slice(commonLen);
      // Create intermediate node
      const mid = makeNode();
      mid.children.set(edgeSuffix, child);
      node.children.delete(edge);
      node.children.set(prefix, mid);
      this._insertAt(mid, wordSuffix);
      return;
    }
    // No matching edge: create new
    const newNode = makeNode();
    newNode.isEnd = true;
    this._size++;
    node.children.set(remaining, newNode);
  }

  /** Return true if word exists in the tree. */
  search(word: string): boolean {
    let node = this.root;
    let remaining = word;
    while (remaining !== '') {
      let found = false;
      for (const [edge, child] of node.children) {
        if (remaining.startsWith(edge)) {
          remaining = remaining.slice(edge.length);
          node = child;
          found = true;
          break;
        }
      }
      if (!found) return false;
    }
    return node.isEnd;
  }

  /** Delete a word from the tree. Returns true if it existed. */
  delete(word: string): boolean {
    return this._deleteAt(this.root, word);
  }

  private _deleteAt(node: RadixNode, remaining: string): boolean {
    if (remaining === '') {
      if (!node.isEnd) return false;
      node.isEnd = false;
      this._size--;
      return true;
    }
    for (const [edge, child] of node.children) {
      if (remaining.startsWith(edge)) {
        const deleted = this._deleteAt(child, remaining.slice(edge.length));
        if (deleted && !child.isEnd && child.children.size === 0) {
          node.children.delete(edge);
        }
        return deleted;
      }
    }
    return false;
  }

  /** Return all words that start with the given prefix. */
  startsWith(prefix: string): string[] {
    let node = this.root;
    let remaining = prefix;
    while (remaining !== '') {
      let found = false;
      for (const [edge, child] of node.children) {
        if (remaining.startsWith(edge)) {
          remaining = remaining.slice(edge.length);
          node = child;
          found = true;
          break;
        }
        if (edge.startsWith(remaining)) {
          // Prefix ends inside an edge
          const results: string[] = [];
          this._collect(child, prefix + edge.slice(remaining.length), results);
          return results;
        }
      }
      if (!found) return [];
    }
    const results: string[] = [];
    this._collect(node, prefix, results);
    return results;
  }

  private _collect(node: RadixNode, current: string, results: string[]): void {
    if (node.isEnd) results.push(current);
    for (const [edge, child] of node.children) {
      this._collect(child, current + edge, results);
    }
  }

  /** Number of words in the tree. */
  size(): number {
    return this._size;
  }
}

function commonPrefixLength(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}
