/**
 * Compressed Trie (Patricia Trie / Radix Tree).
 * Compresses chains of single-child nodes into edge labels.
 * Space: O(n) nodes, O(total chars) edge labels.
 */

interface TrieNode {
  children: Map<string, TrieNode>; // key = first char of edge label
  edgeLabel: string; // the compressed edge label
  isEnd: boolean;
}

function makeNode(edgeLabel = '', isEnd = false): TrieNode {
  return { children: new Map(), edgeLabel, isEnd };
}

export class CompressedTrie {
  private root: TrieNode = makeNode();

  insert(word: string): void {
    this.insertAt(this.root, word);
  }

  private insertAt(node: TrieNode, remaining: string): void {
    if (remaining.length === 0) {
      node.isEnd = true;
      return;
    }
    const firstChar = remaining[0];
    const child = node.children.get(firstChar);
    if (!child) {
      const newNode = makeNode(remaining, true);
      node.children.set(firstChar, newNode);
      return;
    }
    // Find common prefix between remaining and child.edgeLabel
    const label = child.edgeLabel;
    let i = 0;
    while (i < label.length && i < remaining.length && label[i] === remaining[i]) i++;

    if (i === label.length) {
      // Full edge label matched, continue into child
      this.insertAt(child, remaining.slice(i));
    } else {
      // Split the edge at position i
      const commonPrefix = label.slice(0, i);
      const oldSuffix = label.slice(i);
      const newSuffix = remaining.slice(i);

      // Create split node
      const splitNode = makeNode(commonPrefix, false);
      // Old child gets shortened edge label
      child.edgeLabel = oldSuffix;
      splitNode.children.set(oldSuffix[0], child);

      // New node for the new suffix
      if (newSuffix.length === 0) {
        splitNode.isEnd = true;
      } else {
        const newNode = makeNode(newSuffix, true);
        splitNode.children.set(newSuffix[0], newNode);
      }

      node.children.set(firstChar, splitNode);
    }
  }

  search(word: string): boolean {
    return this.searchAt(this.root, word);
  }

  private searchAt(node: TrieNode, remaining: string): boolean {
    if (remaining.length === 0) return node.isEnd;
    const firstChar = remaining[0];
    const child = node.children.get(firstChar);
    if (!child) return false;
    const label = child.edgeLabel;
    if (!remaining.startsWith(label)) return false;
    return this.searchAt(child, remaining.slice(label.length));
  }

  startsWith(prefix: string): boolean {
    return this.startsWithAt(this.root, prefix);
  }

  private startsWithAt(node: TrieNode, remaining: string): boolean {
    if (remaining.length === 0) return true;
    const firstChar = remaining[0];
    const child = node.children.get(firstChar);
    if (!child) return false;
    const label = child.edgeLabel;
    if (remaining.length <= label.length) {
      return label.startsWith(remaining);
    }
    if (!remaining.startsWith(label)) return false;
    return this.startsWithAt(child, remaining.slice(label.length));
  }

  delete(word: string): boolean {
    return this.deleteAt(this.root, word);
  }

  private deleteAt(node: TrieNode, remaining: string): boolean {
    if (remaining.length === 0) {
      if (!node.isEnd) return false;
      node.isEnd = false;
      return true;
    }
    const firstChar = remaining[0];
    const child = node.children.get(firstChar);
    if (!child) return false;
    const label = child.edgeLabel;
    if (!remaining.startsWith(label)) return false;
    const deleted = this.deleteAt(child, remaining.slice(label.length));
    if (!deleted) return false;
    // Cleanup: if child has no children and not end, remove it
    if (!child.isEnd && child.children.size === 0) {
      node.children.delete(firstChar);
    } else if (!child.isEnd && child.children.size === 1) {
      // Merge with single child
      const [grandChild] = child.children.values();
      child.edgeLabel = child.edgeLabel + grandChild.edgeLabel;
      child.isEnd = grandChild.isEnd;
      child.children = grandChild.children;
    }
    return true;
  }

  getWordsWithPrefix(prefix: string): string[] {
    const result: string[] = [];
    // Navigate to prefix endpoint
    let node = this.root;
    let remaining = prefix;
    while (remaining.length > 0) {
      const firstChar = remaining[0];
      const child = node.children.get(firstChar);
      if (!child) return result;
      const label = child.edgeLabel;
      if (remaining.length < label.length) {
        if (label.startsWith(remaining)) {
          // Collect all from this subtree
          this.collectAll(child, prefix.slice(0, prefix.length - remaining.length) + label, result);
          return result;
        }
        return result;
      }
      if (!remaining.startsWith(label)) return result;
      remaining = remaining.slice(label.length);
      node = child;
    }
    this.collectAll(node, prefix, result);
    return result;
  }

  private collectAll(node: TrieNode, currentWord: string, result: string[]): void {
    if (node.isEnd) result.push(currentWord);
    for (const child of node.children.values()) {
      this.collectAll(child, currentWord + child.edgeLabel, result);
    }
  }
}
