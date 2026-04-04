interface BTreeNode<T> {
  keys: T[];
  children: BTreeNode<T>[];
  isLeaf: boolean;
}

export class BTreeBulkLoad<T> {
  private root: BTreeNode<T>;
  private t: number; // minimum degree

  constructor(t: number = 3) {
    this.t = t;
    this.root = { keys: [], children: [], isLeaf: true };
  }

  bulkLoad(data: T[]): void {
    const sorted = [...data].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    for (const item of sorted) {
      this.insert(item);
    }
  }

  insert(key: T): void {
    if (this.root.keys.length === 2 * this.t - 1) {
      const oldRoot = this.root;
      this.root = { keys: [], children: [oldRoot], isLeaf: false };
      this.splitChild(this.root, 0);
    }
    this.insertNonFull(this.root, key);
  }

  private insertNonFull(node: BTreeNode<T>, key: T): void {
    let i = node.keys.length - 1;
    if (node.isLeaf) {
      node.keys.push(key);
      while (i >= 0 && key < node.keys[i]) {
        node.keys[i + 1] = node.keys[i];
        i--;
      }
      node.keys[i + 1] = key;
    } else {
      while (i >= 0 && key < node.keys[i]) i--;
      i++;
      if (node.children[i].keys.length === 2 * this.t - 1) {
        this.splitChild(node, i);
        if (key > node.keys[i]) i++;
      }
      this.insertNonFull(node.children[i], key);
    }
  }

  private splitChild(parent: BTreeNode<T>, i: number): void {
    const t = this.t;
    const child = parent.children[i];
    const newNode: BTreeNode<T> = { keys: [], children: [], isLeaf: child.isLeaf };
    parent.keys.splice(i, 0, child.keys[t - 1]);
    parent.children.splice(i + 1, 0, newNode);
    newNode.keys = child.keys.splice(t);
    child.keys.pop();
    if (!child.isLeaf) {
      newNode.children = child.children.splice(t);
    }
  }

  search(key: T): boolean {
    return this.searchNode(this.root, key);
  }

  private searchNode(node: BTreeNode<T>, key: T): boolean {
    let i = 0;
    while (i < node.keys.length && key > node.keys[i]) i++;
    if (i < node.keys.length && key === node.keys[i]) return true;
    if (node.isLeaf) return false;
    return this.searchNode(node.children[i], key);
  }

  toSortedArray(): T[] {
    const result: T[] = [];
    const traverse = (node: BTreeNode<T>) => {
      if (node.isLeaf) {
        result.push(...node.keys);
        return;
      }
      for (let i = 0; i < node.keys.length; i++) {
        traverse(node.children[i]);
        result.push(node.keys[i]);
      }
      traverse(node.children[node.keys.length]);
    };
    traverse(this.root);
    return result;
  }
}
