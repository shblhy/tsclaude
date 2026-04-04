// Ternary Search Tree: trie with three children (left/equal/right) for string storage

interface TSTNode {
  char: string;
  value: unknown | undefined;
  left: TSTNode | null;
  right: TSTNode | null;
  mid: TSTNode | null;
}

function makeNode(c: string): TSTNode {
  return { char: c, value: undefined, left: null, right: null, mid: null };
}

function insert(node: TSTNode | null, key: string, value: unknown, idx: number): TSTNode {
  const c = key[idx];
  if (!node) node = makeNode(c);

  if (c < node.char) {
    node.left = insert(node.left, key, value, idx);
  } else if (c > node.char) {
    node.right = insert(node.right, key, value, idx);
  } else if (idx < key.length - 1) {
    node.mid = insert(node.mid, key, value, idx + 1);
  } else {
    node.value = value;
  }
  return node;
}

function search(node: TSTNode | null, key: string, idx: number): TSTNode | null {
  if (!node || idx >= key.length) return null;
  const c = key[idx];
  if (c < node.char) return search(node.left, key, idx);
  if (c > node.char) return search(node.right, key, idx);
  if (idx === key.length - 1) return node;
  return search(node.mid, key, idx + 1);
}

function collectAll(node: TSTNode | null, prefix: string, results: string[]): void {
  if (!node) return;
  collectAll(node.left, prefix, results);
  if (node.value !== undefined) results.push(prefix + node.char);
  collectAll(node.mid, prefix + node.char, results);
  collectAll(node.right, prefix, results);
}

export class TernarySearchTree<V = unknown> {
  private root: TSTNode | null = null;
  private _size = 0;

  set(key: string, value: V): void {
    if (!key.length) return;
    if (!this.has(key)) this._size++;
    this.root = insert(this.root, key, value, 0);
  }

  get(key: string): V | undefined {
    if (!key.length) return undefined;
    const node = search(this.root, key, 0);
    return node?.value as V | undefined;
  }

  has(key: string): boolean {
    if (!key.length) return false;
    const node = search(this.root, key, 0);
    return !!(node && node.value !== undefined);
  }

  /** Get all keys with given prefix */
  keysWithPrefix(prefix: string): string[] {
    if (!prefix.length) return this.keys();
    const node = search(this.root, prefix, 0);
    if (!node) return [];
    const results: string[] = [];
    if (node.value !== undefined) results.push(prefix);
    collectAll(node.mid, prefix, results);
    return results;
  }

  /** Get all keys */
  keys(): string[] {
    const results: string[] = [];
    collectAll(this.root, '', results);
    return results.sort();
  }

  get size(): number { return this._size; }
}
