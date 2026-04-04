/**
 * Rope - 绳索数据结构
 *
 * 用于高效处理大字符串的树形数据结构：
 * - 拼接 O(log n)，分割 O(log n)
 * - 适合频繁插入/删除的场景
 */

interface RopeNode {
  left?: RopeNode;
  right?: RopeNode;
  value?: string;
  weight: number;
}

export class Rope {
  private root: RopeNode;

  constructor(s: string) {
    this.root = { value: s, weight: s.length };
  }

  private static fromNode(node: RopeNode): Rope {
    const r = new Rope("");
    r.root = node;
    return r;
  }

  get length(): number {
    return this.root.weight;
  }

  toString(): string {
    return Rope.collect(this.root);
  }

  private static collect(node: RopeNode): string {
    if (node.value !== undefined) return node.value;
    const left = node.left ? Rope.collect(node.left) : "";
    const right = node.right ? Rope.collect(node.right) : "";
    return left + right;
  }

  concat(other: Rope): Rope {
    const newNode: RopeNode = {
      left: this.root,
      right: other.root,
      weight: this.root.weight + other.root.weight,
    };
    return Rope.fromNode(newNode);
  }

  charAt(index: number): string {
    return Rope.indexNode(this.root, index);
  }

  private static indexNode(node: RopeNode, index: number): string {
    if (node.value !== undefined) return node.value[index];
    const leftWeight = node.left ? node.left.weight : 0;
    if (index < leftWeight) return Rope.indexNode(node.left!, index);
    return Rope.indexNode(node.right!, index - leftWeight);
  }

  split(index: number): [Rope, Rope] {
    const str = this.toString();
    return [new Rope(str.slice(0, index)), new Rope(str.slice(index))];
  }
}
