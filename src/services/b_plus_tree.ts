// B+ Tree: balanced tree with all values in leaves, internal nodes as index

interface LeafNode<K, V> {
  type: "leaf";
  keys: K[];
  values: V[];
  next: LeafNode<K, V> | null;
}

interface InternalNode<K, V> {
  type: "internal";
  keys: K[];
  children: BPlusNode<K, V>[];
}

type BPlusNode<K, V> = LeafNode<K, V> | InternalNode<K, V>;

export class BPlusTree<K, V> {
  private root: BPlusNode<K, V>;
  private order: number; // max keys per node

  constructor(order: number = 4) {
    this.order = Math.max(3, order);
    this.root = { type: "leaf", keys: [], values: [], next: null };
  }

  search(key: K): V | undefined {
    const leaf = this.findLeaf(key);
    const idx = leaf.keys.indexOf(key);
    return idx >= 0 ? leaf.values[idx] : undefined;
  }

  insert(key: K, value: V): void {
    const result = this.insertNode(this.root, key, value);
    if (result) {
      // Root was split
      const newRoot: InternalNode<K, V> = {
        type: "internal",
        keys: [result.key],
        children: [this.root, result.node],
      };
      this.root = newRoot;
    }
  }

  range(lo: K, hi: K): { key: K; value: V }[] {
    let leaf = this.findLeaf(lo);
    const result: { key: K; value: V }[] = [];
    while (leaf !== null) {
      for (let i = 0; i < leaf.keys.length; i++) {
        if (leaf.keys[i] >= lo && leaf.keys[i] <= hi) {
          result.push({ key: leaf.keys[i], value: leaf.values[i] });
        }
      }
      if (leaf.keys[leaf.keys.length - 1] > hi) break;
      leaf = leaf.next!;
    }
    return result;
  }

  private findLeaf(key: K): LeafNode<K, V> {
    let node = this.root;
    while (node.type === "internal") {
      let i = 0;
      while (i < node.keys.length && key >= node.keys[i]) i++;
      node = node.children[i];
    }
    return node;
  }

  private insertNode(
    node: BPlusNode<K, V>,
    key: K,
    value: V
  ): { key: K; node: BPlusNode<K, V> } | null {
    if (node.type === "leaf") {
      // Find insert position
      let i = 0;
      while (i < node.keys.length && key > node.keys[i]) i++;
      if (node.keys[i] === key) {
        node.values[i] = value; // overwrite
        return null;
      }
      node.keys.splice(i, 0, key);
      node.values.splice(i, 0, value);
      if (node.keys.length < this.order) return null;
      return this.splitLeaf(node);
    } else {
      // Internal node
      let i = 0;
      while (i < node.keys.length && key >= node.keys[i]) i++;
      const result = this.insertNode(node.children[i], key, value);
      if (!result) return null;
      node.keys.splice(i, 0, result.key);
      node.children.splice(i + 1, 0, result.node);
      if (node.keys.length < this.order) return null;
      return this.splitInternal(node);
    }
  }

  private splitLeaf(
    leaf: LeafNode<K, V>
  ): { key: K; node: LeafNode<K, V> } {
    const mid = Math.ceil(leaf.keys.length / 2);
    const newLeaf: LeafNode<K, V> = {
      type: "leaf",
      keys: leaf.keys.splice(mid),
      values: leaf.values.splice(mid),
      next: leaf.next,
    };
    leaf.next = newLeaf;
    return { key: newLeaf.keys[0], node: newLeaf };
  }

  private splitInternal(
    node: InternalNode<K, V>
  ): { key: K; node: InternalNode<K, V> } {
    const mid = Math.floor(node.keys.length / 2);
    const pushUpKey = node.keys[mid];
    const newNode: InternalNode<K, V> = {
      type: "internal",
      keys: node.keys.splice(mid + 1),
      children: node.children.splice(mid + 1),
    };
    node.keys.splice(mid); // remove pushed-up key
    return { key: pushUpKey, node: newNode };
  }
}
