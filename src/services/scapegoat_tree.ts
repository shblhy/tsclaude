/**
 * Scapegoat Tree - a self-balancing BST that rebuilds unbalanced subtrees.
 * Balance parameter alpha (0.5 < alpha < 1) controls balance threshold.
 */
interface SGNode {
  key: number;
  left: SGNode | null;
  right: SGNode | null;
}

function sgNode(key: number): SGNode {
  return { key, left: null, right: null };
}

function subtreeSize(n: SGNode | null): number {
  if (!n) return 0;
  return 1 + subtreeSize(n.left) + subtreeSize(n.right);
}

function flatten(n: SGNode | null, arr: SGNode[]): void {
  if (!n) return;
  flatten(n.left, arr);
  arr.push(n);
  flatten(n.right, arr);
}

function buildBalanced(arr: SGNode[], lo: number, hi: number): SGNode | null {
  if (lo > hi) return null;
  const mid = Math.floor((lo + hi) / 2);
  arr[mid].left = buildBalanced(arr, lo, mid - 1);
  arr[mid].right = buildBalanced(arr, mid + 1, hi);
  return arr[mid];
}

function rebuild(n: SGNode): SGNode {
  const arr: SGNode[] = [];
  flatten(n, arr);
  return buildBalanced(arr, 0, arr.length - 1)!;
}

export class ScapegoatTree {
  private root: SGNode | null = null;
  private _size = 0;
  private _maxSize = 0;
  private alpha: number;

  constructor(alpha = 0.7) {
    this.alpha = alpha;
  }

  contains(key: number): boolean {
    let n = this.root;
    while (n) {
      if (key < n.key) n = n.left;
      else if (key > n.key) n = n.right;
      else return true;
    }
    return false;
  }

  insert(key: number): void {
    const path: SGNode[] = [];
    let n = this.root;
    let parent: SGNode | null = null;
    let isLeft = false;

    while (n) {
      path.push(n);
      parent = n;
      if (key < n.key) { n = n.left; isLeft = true; }
      else if (key > n.key) { n = n.right; isLeft = false; }
      else return; // duplicate
    }

    const newNode = sgNode(key);
    if (!parent) { this.root = newNode; }
    else if (isLeft) parent.left = newNode;
    else parent.right = newNode;

    this._size++;
    if (this._size > this._maxSize) this._maxSize = this._size;

    // Find scapegoat
    const depth = path.length;
    if (depth > Math.log(this._size) / Math.log(1 / this.alpha)) {
      for (let i = path.length - 1; i >= 0; i--) {
        const sz = subtreeSize(path[i]);
        const lsz = subtreeSize(path[i].left);
        const rsz = subtreeSize(path[i].right);
        if (lsz > this.alpha * sz || rsz > this.alpha * sz) {
          const rebuilt = rebuild(path[i]);
          if (i === 0) { this.root = rebuilt; }
          else {
            const p = path[i - 1];
            if (p.left === path[i]) p.left = rebuilt;
            else p.right = rebuilt;
          }
          break;
        }
      }
    }
  }

  delete(key: number): void {
    let n = this.root;
    let parent: SGNode | null = null;
    let isLeft = false;

    while (n && n.key !== key) {
      parent = n;
      if (key < n.key) { n = n.left; isLeft = true; }
      else { n = n.right; isLeft = false; }
    }
    if (!n) return;

    let replacement: SGNode | null;
    if (!n.left) replacement = n.right;
    else if (!n.right) replacement = n.left;
    else {
      // Find in-order successor
      let sucParent = n;
      let suc = n.right!;
      while (suc.left) { sucParent = suc; suc = suc.left; }
      n.key = suc.key;
      if (sucParent === n) sucParent.right = suc.right;
      else sucParent.left = suc.right;
      this._size--;
      if (this._size < this.alpha * this._maxSize) {
        this.root = this.root ? rebuild(this.root) : null;
        this._maxSize = this._size;
      }
      return;
    }

    if (!parent) this.root = replacement;
    else if (isLeft) parent.left = replacement;
    else parent.right = replacement;

    this._size--;
    if (this._size < this.alpha * this._maxSize) {
      this.root = this.root ? rebuild(this.root) : null;
      this._maxSize = this._size;
    }
  }

  size(): number { return this._size; }

  inorder(): number[] {
    const result: number[] = [];
    const visit = (n: SGNode | null) => {
      if (!n) return;
      visit(n.left);
      result.push(n.key);
      visit(n.right);
    };
    visit(this.root);
    return result;
  }
}
