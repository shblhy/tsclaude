/**
 * 第1层：基础设施层 - Singleton
 *
 * 核心职责：
 * - 单例模式实现
 * - 确保类只有一个实例
 * - 延迟初始化
 * - 支持重置实例
 */

export class Singleton<T> {
  private instance: T | null = null;
  private factory: () => T;

  constructor(factory: () => T) {
    this.factory = factory;
  }

  getInstance(): T {
    if (this.instance === null) {
      this.instance = this.factory();
    }
    return this.instance;
  }

  reset(): void {
    this.instance = null;
  }
}
