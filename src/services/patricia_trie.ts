// Patricia Trie (Radix Trie): compact prefix tree with edge compression

interface PNode {
  children: Map<string, PNode>;
  label: string;  // compressed edge label
  isEnd: boolean;
}

function makeNode(label: string, isEnd = false): PNode {
  return { children: new Map(), label, isEnd };
}

function commonPrefix(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

export class PatriciaTrie {
  private root: PNode = makeNode("", false);

  insert(word: string): void {
    this._insert(this.root, word);
  }

  private _insert(node: PNode, remaining: string): void {
    for (const [ch, child] of node.children) {
      const cp = commonPrefix(child.label, remaining);
      if (cp === 0) continue;

      if (cp === child.label.length) {
        if (cp === remaining.length) { child.isEnd = true; return; }
        this._insert(child, remaining.slice(cp));
        return;
      }

      // Split edge
      const before = makeNode(child.label.slice(0, cp), false);
      child.label = child.label.slice(cp);
      before.children.set(child.label[0], child);
      node.children.delete(ch);
      node.children.set(before.label[0], before);

      if (cp === remaining.length) {
        before.isEnd = true;
      } else {
        const newLeaf = makeNode(remaining.slice(cp), true);
        before.children.set(newLeaf.label[0], newLeaf);
      }
      return;
    }
    // No matching edge
    const leaf = makeNode(remaining, true);
    node.children.set(remaining[0], leaf);
  }

  search(word: string): boolean {
    return this._find(this.root, word);
  }

  private _find(node: PNode, remaining: string): boolean {
    if (remaining.length === 0) return node.isEnd;
    const child = node.children.get(remaining[0]);
    if (!child) return false;
    const cp = commonPrefix(child.label, remaining);
    if (cp < child.label.length) return false;
    return this._find(child, remaining.slice(cp));
  }

  startsWith(prefix: string): boolean {
    return this._findPrefix(this.root, prefix);
  }

  private _findPrefix(node: PNode, remaining: string): boolean {
    if (remaining.length === 0) return true;
    const child = node.children.get(remaining[0]);
    if (!child) return false;
    const cp = commonPrefix(child.label, remaining);
    if (cp < remaining.length && cp < child.label.length) return false;
    if (cp >= remaining.length) return true;
    return this._findPrefix(child, remaining.slice(cp));
  }

  delete(word: string): boolean {
    return this._delete(this.root, word);
  }

  private _delete(node: PNode, remaining: string): boolean {
    if (remaining.length === 0) {
      if (!node.isEnd) return false;
      node.isEnd = false;
      return true;
    }
    const child = node.children.get(remaining[0]);
    if (!child) return false;
    const cp = commonPrefix(child.label, remaining);
    if (cp < child.label.length) return false;
    const deleted = this._delete(child, remaining.slice(cp));
    if (deleted && !child.isEnd && child.children.size === 0) {
      node.children.delete(remaining[0]);
    } else if (deleted && !child.isEnd && child.children.size === 1) {
      // Merge single child
      const [, grandchild] = [...child.children.entries()][0];
      child.label = child.label + grandchild.label;
      child.isEnd = grandchild.isEnd;
      child.children = grandchild.children;
    }
    return deleted;
  }
}
