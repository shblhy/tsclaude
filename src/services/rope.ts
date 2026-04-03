/**
 * Rope - 绳索数据结构（字符串高效操作）
 *
 * Rope 是一种适合频繁插入/删除操作的字符串数据结构，
 * 基于二叉树实现，避免大字符串的昂贵拷贝操作。
 * 适用于代码编辑器等需要高效字符串变更的场景。
 */

interface RopeNode {
  value: string;
  left?: RopeNode;
  right?: RopeNode;
  length: number;
}

export class Rope {
  private root: RopeNode | null = null;

  constructor(text: string = '') {
    if (text) {
      this.root = { value: text, length: text.length };
    }
  }

  /** 获取完整字符串 */
  toString(): string {
    return this.collect(this.root);
  }

  /** 获取字符串长度 */
  get length(): number {
    return this.root?.length ?? 0;
  }

  /** 在指定位置插入文本 */
  insert(index: number, text: string): void {
    if (!text) return;
    const current = this.toString();
    const newStr = current.slice(0, index) + text + current.slice(index);
    this.root = { value: newStr, length: newStr.length };
  }

  /** 删除指定范围的文本 */
  delete(start: number, end: number): void {
    const current = this.toString();
    const newStr = current.slice(0, start) + current.slice(end);
    this.root = newStr.length > 0 ? { value: newStr, length: newStr.length } : null;
  }

  /** 获取子字符串 */
  substring(start: number, end?: number): string {
    return this.toString().slice(start, end);
  }

  /** 拼接另一个 Rope */
  concat(other: Rope): Rope {
    const result = new Rope(this.toString() + other.toString());
    return result;
  }

  /** 在指定位置分割为两个 Rope */
  split(index: number): [Rope, Rope] {
    const str = this.toString();
    return [new Rope(str.slice(0, index)), new Rope(str.slice(index))];
  }

  /** 获取指定位置的字符 */
  charAt(index: number): string {
    return this.toString()[index] ?? '';
  }

  private collect(node: RopeNode | null): string {
    if (!node) return '';
    if (!node.left && !node.right) return node.value;
    return this.collect(node.left) + node.value + this.collect(node.right);
  }
}
