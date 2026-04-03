class BTreeNode<T> {
  keys: T[] = [];
  children: BTreeNode<T>[] = [];
  isLeaf = true;

  constructor(public t: number) {}
}

export class BTree<T> {
  private root: BTreeNode<T>;
  private compare: (a: T, b: T) => number;

  constructor(private t: number, comparator?: (a: T, b: T) => number) {
    this.root = new BTreeNode<T>(t);
    this.compare = comparator || ((a: any, b: any) => a - b);
  }

  search(value: T): boolean {
    return this.searchNode(this.root, value);
  }

  private searchNode(node: BTreeNode<T>, value: T): boolean {
    let i = 0;
    while (i < node.keys.length && this.compare(value, node.keys[i]) > 0) {
      i++;
    }

    if (i < node.keys.length && this.compare(value, node.keys[i]) === 0) {
      return true;
    }

    if (node.isLeaf) {
      return false;
    }

    return this.searchNode(node.children[i], value);
  }

  insert(value: T): void {
    const root = this.root;
    if (root.keys.length === 2 * this.t - 1) {
      const newRoot = new BTreeNode<T>(this.t);
      newRoot.isLeaf = false;
      newRoot.children.push(this.root);
      this.splitChild(newRoot, 0);
      this.root = newRoot;
    }
    this.insertNonFull(this.root, value);
  }

  private insertNonFull(node: BTreeNode<T>, value: T): void {
    let i = node.keys.length - 1;

    if (node.isLeaf) {
      node.keys.push(value);
      while (i >= 0 && this.compare(value, node.keys[i]) < 0) {
        node.keys[i + 1] = node.keys[i];
        i--;
      }
      node.keys[i + 1] = value;
    } else {
      while (i >= 0 && this.compare(value, node.keys[i]) < 0) {
        i--;
      }
      i++;

      if (node.children[i].keys.length === 2 * this.t - 1) {
        this.splitChild(node, i);
        if (this.compare(value, node.keys[i]) > 0) {
          i++;
        }
      }
      this.insertNonFull(node.children[i], value);
    }
  }

  private splitChild(parent: BTreeNode<T>, index: number): void {
    const t = this.t;
    const fullChild = parent.children[index];
    const newChild = new BTreeNode<T>(t);
    newChild.isLeaf = fullChild.isLeaf;

    newChild.keys = fullChild.keys.splice(t);
    const midKey = fullChild.keys.pop()!;

    if (!fullChild.isLeaf) {
      newChild.children = fullChild.children.splice(t);
    }

    parent.keys.splice(index, 0, midKey);
    parent.children.splice(index + 1, 0, newChild);
  }

  traverse(): T[] {
    const result: T[] = [];
    this.traverseNode(this.root, result);
    return result;
  }

  private traverseNode(node: BTreeNode<T>, result: T[]): void {
    let i = 0;
    for (; i < node.keys.length; i++) {
      if (!node.isLeaf) {
        this.traverseNode(node.children[i], result);
      }
      result.push(node.keys[i]);
    }
    if (!node.isLeaf) {
      this.traverseNode(node.children[i], result);
    }
  }
}
