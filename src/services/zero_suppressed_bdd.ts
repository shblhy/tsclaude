// Zero-Suppressed BDD (ZDD): compact representation of set families

type NodeId = number;
const EMPTY = 0; // represents empty family (no sets)
const UNIT = 1;  // represents family containing only empty set

interface ZNode { item: number; lo: NodeId; hi: NodeId; }

export class ZDD {
  private nodes: ZNode[] = [
    { item: -1, lo: -1, hi: -1 }, // 0 = EMPTY
    { item: -1, lo: -1, hi: -1 }, // 1 = UNIT
  ];
  private cache = new Map<string, NodeId>();

  empty(): NodeId { return EMPTY; }
  unit(): NodeId { return UNIT; }

  private key(item: number, lo: NodeId, hi: NodeId): string {
    return `${item}:${lo}:${hi}`;
  }

  private node(item: number, lo: NodeId, hi: NodeId): NodeId {
    if (hi === EMPTY) return lo; // ZDD suppression rule
    const k = this.key(item, lo, hi);
    if (this.cache.has(k)) return this.cache.get(k)!;
    const id = this.nodes.length;
    this.nodes.push({ item, lo, hi });
    this.cache.set(k, id);
    return id;
  }

  singleton(item: number): NodeId {
    return this.node(item, EMPTY, UNIT);
  }

  union(f: NodeId, g: NodeId): NodeId {
    if (f === EMPTY) return g;
    if (g === EMPTY) return f;
    if (f === g) return f;
    if (f === UNIT && g === UNIT) return UNIT;

    const fn = this.nodes[f], gn = this.nodes[g];
    if (f === UNIT) return this.node(gn.item, this.union(UNIT, gn.lo), gn.hi);
    if (g === UNIT) return this.node(fn.item, this.union(fn.lo, UNIT), fn.hi);

    if (fn.item === gn.item) {
      return this.node(fn.item, this.union(fn.lo, gn.lo), this.union(fn.hi, gn.hi));
    } else if (fn.item < gn.item) {
      return this.node(fn.item, this.union(fn.lo, g), fn.hi);
    } else {
      return this.node(gn.item, this.union(f, gn.lo), gn.hi);
    }
  }

  intersection(f: NodeId, g: NodeId): NodeId {
    if (f === EMPTY || g === EMPTY) return EMPTY;
    if (f === g) return f;
    if (f === UNIT) return g === UNIT ? UNIT : EMPTY;
    if (g === UNIT) return EMPTY;

    const fn = this.nodes[f], gn = this.nodes[g];
    if (fn.item === gn.item) {
      return this.node(fn.item, this.intersection(fn.lo, gn.lo), this.intersection(fn.hi, gn.hi));
    } else if (fn.item < gn.item) {
      return this.intersection(fn.lo, g);
    } else {
      return this.intersection(f, gn.lo);
    }
  }

  count(f: NodeId): number {
    if (f === EMPTY) return 0;
    if (f === UNIT) return 1;
    const n = this.nodes[f];
    return this.count(n.lo) + this.count(n.hi);
  }
}
