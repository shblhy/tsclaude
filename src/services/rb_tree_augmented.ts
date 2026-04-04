/**
 * Augmented Red-Black Tree for Interval Queries (CLRS Chapter 14).
 * Each node stores an interval [low, high] and an additional "max" field
 * representing the maximum high endpoint in its subtree.
 *
 * This enables O(log n) overlap queries:
 * - findOverlap(l, r): find any interval overlapping [l, r]
 * - findAllOverlaps(l, r): find all intervals overlapping [l, r]
 * - insert(l, r): O(log n)
 *
 * The augmented max field is maintained through rotations automatically.
 */

const RED = 0;
const BLACK = 1;

interface INode {
  low: number;
  high: number;
  max: number;     // max high in subtree
  color: number;
  left: INode | null;
  right: INode | null;
  parent: INode | null;
}

function makeNode(low: number, high: number): INode {
  return { low, high, max: high, color: RED, left: null, right: null, parent: null };
}

export class AugmentedIntervalTree {
  private root: INode | null = null;
  private nil: INode;

  constructor() {
    // Sentinel nil node
    this.nil = {
      low: 0, high: 0, max: 0, color: BLACK,
      left: null, right: null, parent: null
    };
    this.nil.left = this.nil;
    this.nil.right = this.nil;
    this.nil.parent = this.nil;
    this.root = this.nil;
  }

  /** Insert interval [low, high] */
  insert(low: number, high: number): void {
    const z = makeNode(low, high);
    z.left = this.nil;
    z.right = this.nil;
    z.parent = this.nil;

    let y = this.nil;
    let x = this.root!;
    while (x !== this.nil) {
      y = x;
      x.max = Math.max(x.max, high); // update max on path down
      if (z.low < x.low) x = x.left!;
      else x = x.right!;
    }
    z.parent = y;
    if (y === this.nil) this.root = z;
    else if (z.low < y.low) y.left = z;
    else y.right = z;

    this._fixupInsert(z);
  }

  /** Find any interval overlapping [l, r], returns it or null */
  findOverlap(l: number, r: number): { low: number; high: number } | null {
    let x = this.root!;
    while (x !== this.nil) {
      if (this._overlaps(x.low, x.high, l, r)) {
        return { low: x.low, high: x.high };
      }
      if (x.left !== this.nil && x.left!.max >= l) {
        x = x.left!;
      } else {
        x = x.right!;
      }
    }
    return null;
  }

  /** Find all intervals overlapping [l, r] */
  findAllOverlaps(l: number, r: number): Array<{ low: number; high: number }> {
    const result: Array<{ low: number; high: number }> = [];
    this._findAll(this.root!, l, r, result);
    return result;
  }

  private _findAll(
    x: INode,
    l: number,
    r: number,
    result: Array<{ low: number; high: number }>
  ): void {
    if (x === this.nil) return;
    if (x.left !== this.nil && x.left!.max >= l) {
      this._findAll(x.left!, l, r, result);
    }
    if (this._overlaps(x.low, x.high, l, r)) {
      result.push({ low: x.low, high: x.high });
    }
    if (x.right !== this.nil && x.low <= r) {
      this._findAll(x.right!, l, r, result);
    }
  }

  private _overlaps(al: number, ah: number, bl: number, bh: number): boolean {
    return al <= bh && bl <= ah;
  }

  private _updateMax(x: INode): void {
    if (x === this.nil) return;
    x.max = x.high;
    if (x.left !== this.nil) x.max = Math.max(x.max, x.left!.max);
    if (x.right !== this.nil) x.max = Math.max(x.max, x.right!.max);
  }

  private _rotateLeft(x: INode): void {
    const y = x.right!;
    x.right = y.left;
    if (y.left !== this.nil) y.left!.parent = x;
    y.parent = x.parent;
    if (x.parent === this.nil) this.root = y;
    else if (x === x.parent!.left) x.parent!.left = y;
    else x.parent!.right = y;
    y.left = x;
    x.parent = y;
    this._updateMax(x);
    this._updateMax(y);
  }

  private _rotateRight(x: INode): void {
    const y = x.left!;
    x.left = y.right;
    if (y.right !== this.nil) y.right!.parent = x;
    y.parent = x.parent;
    if (x.parent === this.nil) this.root = y;
    else if (x === x.parent!.right) x.parent!.right = y;
    else x.parent!.left = y;
    y.right = x;
    x.parent = y;
    this._updateMax(x);
    this._updateMax(y);
  }

  private _fixupInsert(z: INode): void {
    while (z.parent!.color === RED) {
      if (z.parent === z.parent!.parent!.left) {
        const y = z.parent!.parent!.right!;
        if (y.color === RED) {
          z.parent!.color = BLACK;
          y.color = BLACK;
          z.parent!.parent!.color = RED;
          z = z.parent!.parent!;
        } else {
          if (z === z.parent!.right) {
            z = z.parent!;
            this._rotateLeft(z);
          }
          z.parent!.color = BLACK;
          z.parent!.parent!.color = RED;
          this._rotateRight(z.parent!.parent!);
        }
      } else {
        const y = z.parent!.parent!.left!;
        if (y.color === RED) {
          z.parent!.color = BLACK;
          y.color = BLACK;
          z.parent!.parent!.color = RED;
          z = z.parent!.parent!;
        } else {
          if (z === z.parent!.left) {
            z = z.parent!;
            this._rotateRight(z);
          }
          z.parent!.color = BLACK;
          z.parent!.parent!.color = RED;
          this._rotateLeft(z.parent!.parent!);
        }
      }
    }
    this.root!.color = BLACK;
  }
}
