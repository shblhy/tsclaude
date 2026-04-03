/**
 * RopeString - Rope 字符串数据结构
 *
 * 使用二叉树表示字符串，支持：
 * - O(log n) 的拼接、分割操作
 * - O(log n) 的随机访问
 * - 插入和删除
 */

type RopeNode =
  | { kind: "leaf"; value: string; len: number }
  | { kind: "concat"; left: RopeNode; right: RopeNode; len: number };

function leaf(value: string): RopeNode {
  return { kind: "leaf", value, len: value.length };
}

function concat(left: RopeNode, right: RopeNode): RopeNode {
  return { kind: "concat", left, right, len: left.len + right.len };
}

function ropeToString(node: RopeNode): string {
  if (node.kind === "leaf") return node.value;
  return ropeToString(node.left) + ropeToString(node.right);
}

function ropeCharAt(node: RopeNode, index: number): string {
  if (node.kind === "leaf") return node.value[index] ?? "";
  if (index < node.left.len) return ropeCharAt(node.left, index);
  return ropeCharAt(node.right, index - node.left.len);
}

function ropeSplit(node: RopeNode, index: number): [RopeNode, RopeNode] {
  if (node.kind === "leaf") {
    return [leaf(node.value.slice(0, index)), leaf(node.value.slice(index))];
  }
  if (index <= node.left.len) {
    const [ll, lr] = ropeSplit(node.left, index);
    return [ll, concat(lr, node.right)];
  }
  const [rl, rr] = ropeSplit(node.right, index - node.left.len);
  return [concat(node.left, rl), rr];
}

export class RopeString {
  private root: RopeNode;

  constructor(text: string) {
    this.root = leaf(text);
  }

  private static fromNode(node: RopeNode): RopeString {
    const rope = new RopeString("");
    rope.root = node;
    return rope;
  }

  /** 字符串长度 */
  length(): number {
    return this.root.len;
  }

  /** 转换为普通字符串 */
  toString(): string {
    return ropeToString(this.root);
  }

  /** 拼接另一个 Rope */
  concat(other: RopeString): RopeString {
    return RopeString.fromNode(concat(this.root, other.root));
  }

  /** 随机访问字符 */
  charAt(index: number): string {
    return ropeCharAt(this.root, index);
  }

  /** 在指定位置分割 */
  split(index: number): [RopeString, RopeString] {
    const [left, right] = ropeSplit(this.root, index);
    return [RopeString.fromNode(left), RopeString.fromNode(right)];
  }

  /** 在指定位置插入字符串 */
  insert(index: number, text: string): RopeString {
    const [left, right] = this.split(index);
    return left.concat(new RopeString(text)).concat(right);
  }

  /** 删除指定范围 */
  delete(start: number, end: number): RopeString {
    const [left, rest] = this.split(start);
    const [, right] = rest.split(end - start);
    return left.concat(right);
  }
}
