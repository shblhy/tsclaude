/**
 * 第1层：基础设施层 - Composite
 *
 * 核心职责：
 * - 组合模式
 * - 树形结构
 */

export class Composite<T> {
  private children: Composite<T>[] = [];
  private value?: T;

  constructor(private name: string) {}

  add(child: Composite<T>): void {
    this.children.push(child);
  }

  remove(child: Composite<T>): void {
    const index = this.children.indexOf(child);
    if (index !== -1) {
      this.children.splice(index, 1);
    }
  }

  getChildren(): Composite<T>[] {
    return this.children;
  }

  setValue(value: T): void {
    this.value = value;
  }

  getValue(): T | undefined {
    return this.value;
  }

  getName(): string {
    return this.name;
  }
}
