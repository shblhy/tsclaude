/**
 * 第1层：基础设施层 - DI Container
 *
 * 核心职责：
 * - 依赖注入
 * - 生命周期管理
 * - 自动装配
 */

type Factory<T> = () => T;
type Constructor<T> = new (...args: any[]) => T;

export class DIContainer {
  private singletons = new Map<string, any>();
  private factories = new Map<string, Factory<any>>();

  register<T>(key: string, factory: Factory<T>): void {
    this.factories.set(key, factory);
  }

  registerSingleton<T>(key: string, factory: Factory<T>): void {
    this.factories.set(key, () => {
      if (!this.singletons.has(key)) {
        this.singletons.set(key, factory());
      }
      return this.singletons.get(key);
    });
  }

  resolve<T>(key: string): T {
    const factory = this.factories.get(key);
    if (!factory) {
      throw new Error(`No factory registered for ${key}`);
    }
    return factory();
  }

  clear(): void {
    this.singletons.clear();
    this.factories.clear();
  }
}
