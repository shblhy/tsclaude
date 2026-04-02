/**
 * 第1层：基础设施层 - Factory
 *
 * 核心职责：
 * - 工厂模式实现
 * - 注册类型创建器
 * - 根据类型创建对象
 * - 解耦对象创建逻辑
 */

export class Factory<T> {
  private creators: Map<string, () => T> = new Map();

  register(type: string, creator: () => T): void {
    this.creators.set(type, creator);
  }

  create(type: string): T {
    const creator = this.creators.get(type);
    if (!creator) {
      throw new Error(`Unknown type: ${type}`);
    }
    return creator();
  }

  has(type: string): boolean {
    return this.creators.has(type);
  }
}
