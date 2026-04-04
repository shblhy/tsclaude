/**
 * Fusion Tree: Integer data structure that achieves O(log_w n) query time
 * by packing multiple keys into a single machine word.
 * This is a simplified/educational implementation using sorted arrays
 * to demonstrate the interface and correctness of the structure.
 * Real Fusion Trees use bit-parallel techniques on w-bit words.
 */

const B = 5; // branching factor (B^5 = universe split)

class FusionNode {
  keys: number[] = [];
  children: FusionNode[] = [];
  isLeaf: boolean = true;

  isFull(): boolean {
    return this.keys.length >= B - 1;
  }
}

export class FusionTree {
  private root: FusionNode;

  constructor() {
    this.root = new FusionNode();
  }

  contains(x: number): boolean {
    return this._search(this.root, x);
  }

  insert(x: number): void {
    if (this.contains(x)) return;
    if (this.root.isFull()) {
      const newRoot = new FusionNode();
      newRoot.isLeaf = false;
      newRoot.children.push(this.root);
      this._splitChild(newRoot, 0);
      this.root = newRoot;
    }
    this._insertNonFull(this.root, x);
  }

  delete(x: number): void {
    this._delete(this.root, x);
    if (!this.root.isLeaf && this.root.keys.length === 0 && this.root.children.length === 1) {
      this.root = this.root.children[0];
    }
  }

  predecessor(x: number): number | null {
    let result: number | null = null;
    let node: FusionNode | null = this.root;
    this._predHelper(node, x, (v: number) => {
      if (result === null || v > result) result = v;
    });
    return result;
  }

  successor(x: number): number | null {
    let result: number | null = null;
    this._succHelper(this.root, x, (v: number) => {
      if (result === null || v < result) result = v;
    });
    return result;
  }

  private _predHelper(node: FusionNode, x: number, cb: (v: number) => void): void {
    for (let i = 0; i < node.keys.length; i++) {
      if (node.keys[i] < x) cb(node.keys[i]);
    }
    if (!node.isLeaf) {
      for (const child of node.children) {
        this._predHelper(child, x, cb);
      }
    }
  }

  private _succHelper(node: FusionNode, x: number, cb: (v: number) => void): void {
    for (let i = 0; i < node.keys.length; i++) {
      if (node.keys[i] > x) cb(node.keys[i]);
    }
    if (!node.isLeaf) {
      for (const child of node.children) {
        this._succHelper(child, x, cb);
      }
    }
  }

  private _search(node: FusionNode, x: number): boolean {
    let i = 0;
    while (i < node.keys.length && x > node.keys[i]) i++;
    if (i < node.keys.length && x === node.keys[i]) return true;
    if (node.isLeaf) return false;
    return this._search(node.children[i], x);
  }

  private _insertNonFull(node: FusionNode, x: number): void {
    let i = node.keys.length - 1;
    if (node.isLeaf) {
      node.keys.push(0);
      while (i >= 0 && x < node.keys[i]) {
        node.keys[i + 1] = node.keys[i];
        i--;
      }
      node.keys[i + 1] = x;
    } else {
      while (i >= 0 && x < node.keys[i]) i--;
      i++;
      if (node.children[i].isFull()) {
        this._splitChild(node, i);
        if (x > node.keys[i]) i++;
      }
      this._insertNonFull(node.children[i], x);
    }
  }

  private _splitChild(parent: FusionNode, i: number): void {
    const full = parent.children[i];
    const mid = Math.floor((B - 1) / 2);
    const newNode = new FusionNode();
    newNode.isLeaf = full.isLeaf;

    newNode.keys = full.keys.splice(mid + 1);
    const midKey = full.keys.pop()!;

    if (!full.isLeaf) {
      newNode.children = full.children.splice(mid + 1);
    }

    parent.keys.splice(i, 0, midKey);
    parent.children.splice(i + 1, 0, newNode);
  }

  private _delete(node: FusionNode, x: number): void {
    const i = this._findKey(node, x);

    if (i < node.keys.length && node.keys[i] === x) {
      if (node.isLeaf) {
        node.keys.splice(i, 1);
      } else {
        this._deleteFromInternal(node, i);
      }
    } else if (!node.isLeaf) {
      const last = i === node.keys.length;
      if (node.children[i].keys.length < Math.ceil((B - 1) / 2)) {
        this._fill(node, i);
      }
      if (last && i > node.keys.length) {
        this._delete(node.children[i - 1], x);
      } else {
        this._delete(node.children[i], x);
      }
    }
  }

  private _findKey(node: FusionNode, x: number): number {
    let i = 0;
    while (i < node.keys.length && node.keys[i] < x) i++;
    return i;
  }

  private _deleteFromInternal(node: FusionNode, i: number): void {
    const x = node.keys[i];
    const minKeys = Math.ceil((B - 1) / 2);
    if (node.children[i].keys.length >= minKeys) {
      const pred = this._getPred(node.children[i]);
      node.keys[i] = pred;
      this._delete(node.children[i], pred);
    } else if (node.children[i + 1].keys.length >= minKeys) {
      const succ = this._getSucc(node.children[i + 1]);
      node.keys[i] = succ;
      this._delete(node.children[i + 1], succ);
    } else {
      this._merge(node, i);
      this._delete(node.children[i], x);
    }
  }

  private _getPred(node: FusionNode): number {
    while (!node.isLeaf) node = node.children[node.children.length - 1];
    return node.keys[node.keys.length - 1];
  }

  private _getSucc(node: FusionNode): number {
    while (!node.isLeaf) node = node.children[0];
    return node.keys[0];
  }

  private _fill(node: FusionNode, i: number): void {
    const minKeys = Math.ceil((B - 1) / 2);
    if (i !== 0 && node.children[i - 1].keys.length >= minKeys) {
      this._borrowFromPrev(node, i);
    } else if (i !== node.keys.length && node.children[i + 1].keys.length >= minKeys) {
      this._borrowFromNext(node, i);
    } else {
      if (i !== node.keys.length) this._merge(node, i);
      else this._merge(node, i - 1);
    }
  }

  private _borrowFromPrev(node: FusionNode, i: number): void {
    const child = node.children[i];
    const sibling = node.children[i - 1];
    child.keys.unshift(node.keys[i - 1]);
    node.keys[i - 1] = sibling.keys.pop()!;
    if (!sibling.isLeaf) child.children.unshift(sibling.children.pop()!);
  }

  private _borrowFromNext(node: FusionNode, i: number): void {
    const child = node.children[i];
    const sibling = node.children[i + 1];
    child.keys.push(node.keys[i]);
    node.keys[i] = sibling.keys.shift()!;
    if (!sibling.isLeaf) child.children.push(sibling.children.shift()!);
  }

  private _merge(node: FusionNode, i: number): void {
    const left = node.children[i];
    const right = node.children[i + 1];
    left.keys.push(node.keys[i]);
    left.keys.push(...right.keys);
    if (!left.isLeaf) left.children.push(...right.children);
    node.keys.splice(i, 1);
    node.children.splice(i + 1, 1);
  }
}
