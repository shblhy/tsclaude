interface SplayNode {
  key: number;
  left: SplayNode | null;
  right: SplayNode | null;
  parent: SplayNode | null;
  size: number;
}

function newNode(key: number): SplayNode {
  return { key, left: null, right: null, parent: null, size: 1 };
}

function updateSize(n: SplayNode): void {
  n.size = 1 + (n.left?.size ?? 0) + (n.right?.size ?? 0);
}

function rotateRight(x: SplayNode): SplayNode {
  const y = x.left!;
  x.left = y.right;
  if (y.right) y.right.parent = x;
  y.parent = x.parent;
  if (x.parent) {
    if (x.parent.left === x) x.parent.left = y;
    else x.parent.right = y;
  }
  y.right = x;
  x.parent = y;
  updateSize(x);
  updateSize(y);
  return y;
}

function rotateLeft(x: SplayNode): SplayNode {
  const y = x.right!;
  x.right = y.left;
  if (y.left) y.left.parent = x;
  y.parent = x.parent;
  if (x.parent) {
    if (x.parent.left === x) x.parent.left = y;
    else x.parent.right = y;
  }
  y.left = x;
  x.parent = y;
  updateSize(x);
  updateSize(y);
  return y;
}

function splay(x: SplayNode): SplayNode {
  while (x.parent) {
    const p = x.parent;
    if (!p.parent) {
      if (p.left === x) rotateRight(p);
      else rotateLeft(p);
    } else {
      const g = p.parent;
      if (g.left === p && p.left === x) {
        rotateRight(g);
        rotateRight(p);
      } else if (g.right === p && p.right === x) {
        rotateLeft(g);
        rotateLeft(p);
      } else if (g.left === p && p.right === x) {
        rotateLeft(p);
        rotateRight(g);
      } else {
        rotateRight(p);
        rotateLeft(g);
      }
    }
  }
  return x;
}

function findRoot(n: SplayNode): SplayNode {
  let cur = n;
  while (cur.parent) cur = cur.parent;
  return cur;
}

export class SplayForest {
  private roots: Map<number, SplayNode | null> = new Map();
  private nextId = 0;

  newTree(): number {
    const id = this.nextId++;
    this.roots.set(id, null);
    return id;
  }

  insert(treeId: number, key: number): void {
    const root = this.roots.get(treeId) ?? null;
    const node = newNode(key);
    if (!root) {
      this.roots.set(treeId, node);
      return;
    }
    let cur = root;
    while (true) {
      cur.size++;
      if (key <= cur.key) {
        if (!cur.left) { cur.left = node; node.parent = cur; break; }
        cur = cur.left;
      } else {
        if (!cur.right) { cur.right = node; node.parent = cur; break; }
        cur = cur.right;
      }
    }
    this.roots.set(treeId, splay(node));
  }

  search(treeId: number, key: number): boolean {
    let cur = this.roots.get(treeId) ?? null;
    let last: SplayNode | null = null;
    while (cur) {
      last = cur;
      if (key === cur.key) {
        this.roots.set(treeId, splay(cur));
        return true;
      }
      cur = key < cur.key ? cur.left : cur.right;
    }
    if (last) this.roots.set(treeId, splay(last));
    return false;
  }

  merge(t1: number, t2: number): number {
    const r1 = this.roots.get(t1) ?? null;
    const r2 = this.roots.get(t2) ?? null;
    const merged = this.mergeNodes(r1, r2);
    const newId = this.nextId++;
    this.roots.set(newId, merged);
    this.roots.delete(t1);
    this.roots.delete(t2);
    return newId;
  }

  private mergeNodes(r1: SplayNode | null, r2: SplayNode | null): SplayNode | null {
    if (!r1) return r2;
    if (!r2) return r1;
    // find max in r1
    let maxNode = r1;
    while (maxNode.right) maxNode = maxNode.right;
    const newRoot = splay(maxNode);
    // newRoot has no right child
    newRoot.right = r2;
    r2.parent = newRoot;
    updateSize(newRoot);
    return newRoot;
  }

  inorder(treeId: number): number[] {
    const result: number[] = [];
    const traverse = (n: SplayNode | null) => {
      if (!n) return;
      traverse(n.left);
      result.push(n.key);
      traverse(n.right);
    };
    traverse(this.roots.get(treeId) ?? null);
    return result;
  }

  size(treeId: number): number {
    return (this.roots.get(treeId) ?? null)?.size ?? 0;
  }
}
