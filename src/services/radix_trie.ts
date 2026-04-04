// Radix Trie: compressed trie mapping string keys to values

interface RNode<V> {
  label: string;
  value?: V;
  children: Map<string, RNode<V>>;
}

function commonPrefix(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

export class RadixTrie<V> {
  private root: RNode<V> = { label: "", children: new Map() };

  insert(key: string, value: V): void {
    this._insert(this.root, key, value);
  }

  private _insert(node: RNode<V>, remaining: string, value: V): void {
    for (const [, child] of node.children) {
      const cp = commonPrefix(child.label, remaining);
      if (cp === 0) continue;

      if (cp === child.label.length && cp === remaining.length) {
        child.value = value;
        return;
      }
      if (cp === child.label.length) {
        this._insert(child, remaining.slice(cp), value);
        return;
      }

      // Split
      const split: RNode<V> = { label: child.label.slice(0, cp), children: new Map() };
      child.label = child.label.slice(cp);
      split.children.set(child.label[0], child);
      node.children.delete(split.label[0] === child.label[0] ? child.label[0] : split.label[0]);
      // Re-key
      for (const [k, v] of [...node.children]) {
        if (v === child) { node.children.delete(k); break; }
      }
      node.children.set(split.label[0], split);

      if (cp === remaining.length) {
        split.value = value;
      } else {
        const leaf: RNode<V> = { label: remaining.slice(cp), value, children: new Map() };
        split.children.set(leaf.label[0], leaf);
      }
      return;
    }
    const leaf: RNode<V> = { label: remaining, value, children: new Map() };
    node.children.set(remaining[0], leaf);
  }

  get(key: string): V | undefined {
    return this._get(this.root, key);
  }

  private _get(node: RNode<V>, remaining: string): V | undefined {
    if (remaining.length === 0) return node.value;
    const child = node.children.get(remaining[0]);
    if (!child) return undefined;
    const cp = commonPrefix(child.label, remaining);
    if (cp < child.label.length) return undefined;
    return this._get(child, remaining.slice(cp));
  }

  withPrefix(prefix: string): V[] {
    const node = this._findNode(this.root, prefix);
    if (!node) return [];
    const result: V[] = [];
    this._collect(node, result);
    return result;
  }

  private _findNode(node: RNode<V>, remaining: string): RNode<V> | null {
    if (remaining.length === 0) return node;
    const child = node.children.get(remaining[0]);
    if (!child) return null;
    const cp = commonPrefix(child.label, remaining);
    if (cp < remaining.length && cp < child.label.length) return null;
    if (cp >= remaining.length) return child;
    return this._findNode(child, remaining.slice(cp));
  }

  private _collect(node: RNode<V>, out: V[]): void {
    if (node.value !== undefined) out.push(node.value);
    for (const child of node.children.values()) this._collect(child, out);
  }
}
