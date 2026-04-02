/**
 * 第1层：基础设施层 - Builder
 *
 * 核心职责：
 * - 构建器模式实现
 * - 链式调用构建对象
 * - 支持初始值
 * - 类型安全的属性设置
 */

export class Builder<T> {
  private data: Partial<T>;

  constructor(initial: Partial<T> = {}) {
    this.data = { ...initial };
  }

  set<K extends keyof T>(key: K, value: T[K]): this {
    this.data[key] = value;
    return this;
  }

  build(): T {
    return this.data as T;
  }
}
