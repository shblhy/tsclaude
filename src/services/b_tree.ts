/**
 * BTree - B 树
 *
 * 阶为 2t 的 B 树，支持：
 * - 插入（自动分裂保持平衡）
 * - 查找
 * - 中序遍历
 */

interface BTreeNode<T> {
  keys: T[];
  children: BTreeNode<T>[];
  isLeaf: boolean;
}

function createNode<T>(isLeaf: boolean): BTreeNode<T> {
  return { keys: [], children: [], isLeaf };
}

export class BTree<T> {
  private root: BTreeNode<T>;
  private t: number; // minimum degree
  private _size = 0;
  private cmp: (a: T, b: T) => number;

  constructor(minDegree = 2, compare?: (a: T, b: T) => number) {
    this.t = minDegree;
    this.cmp = compare ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    this.root = createNode<T>(true);
  }

  contains(key: T): boolean {
    return this.search(this.root, key);
  }

  private search(node: BTreeNode<T>, key: T): boolean {
    let i = 0;
    while (i < node.keys.length && this.cmp(key, node.keys[i]) > 0) i++;
    if (i < node.keys.length && this.cmp(key, node.keys[i]) === 0) return true;
    if (node.isLeaf) return false;
    return this.search(node.children[i], key);
  }

  insert(key: T): void {
    if (this.search(this.root, key)) return; // duplicate
    if (this.root.keys.length === 2 * this.t - 1) {
      const newRoot = createNode<T>(false);
      newRoot.children.push(this.root);
      this.splitChild(newRoot, 0);
      this.root = newRoot;
    }
    this.insertNonFull(this.root, key);
    this._size++;
  }

  private splitChild(parent: BTreeNode<T>, i: number): void {
    const t = this.t;
    const child = parent.children[i];
    const newNode = createNode<T>(child.isLeaf);
    parent.keys.splice(i, 0, child.keys[t - 1]);
    parent.children.splice(i + 1, 0, newNode);
    newNode.keys = child.keys.splice(t, t - 1);
    child.keys.splice(t - 1, 1);
    if (!child.isLeaf) {
      newNode.children = child.children.splice(t);
    }
  }

  private insertNonFull(node: BTreeNode<T>, key: T): void {
    let i = node.keys.length - 1;
    if (node.isLeaf) {
      node.keys.push(key);
      while (i >= 0 && this.cmp(key, node.keys[i]) < 0) {
        node.keys[i + 1] = node.keys[i];
        i--;
      }
      node.keys[i + 1] = key;
    } else {
      while (i >= 0 && this.cmp(key, node.keys[i]) < 0) i--;
      i++;
      if (node.children[i].keys.length === 2 * this.t - 1) {
        this.splitChild(node, i);
        if (this.cmp(key, node.keys[i]) > 0) i++;
      }
      this.insertNonFull(node.children[i], key);
    }
  }

  inorder(): T[] {
    const result: T[] = [];
    this.inorderNode(this.root, result);
    return result;
  }

  private inorderNode(node: BTreeNode<T>, result: T[]): void {
    for (let i = 0; i < node.keys.length; i++) {
      if (!node.isLeaf) this.inorderNode(node.children[i], result);
      result.push(node.keys[i]);
    }
    if (!node.isLeaf) this.inorderNode(node.children[node.keys.length], result);
  }

  size(): number {
    return this._size;
  }
}
