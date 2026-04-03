/**
 * DependencyInjection - 依赖注入容器
 *
 * 轻量级的 IoC（控制反转）容器，支持：
 * - 单例（singleton）和工厂（factory）绑定
 * - 构造函数注入和手动注册
 * - 循环依赖检测
 */

export type Token<T> = string | symbol;
export type Factory<T> = (container: DIContainer) => T;

interface Binding<T> {
  factory: Factory<T>;
  singleton: boolean;
  instance?: T;
}

export class DIContainer {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private bindings = new Map<Token<any>, Binding<any>>();
  private resolving = new Set<Token<unknown>>();

  /** 注册工厂（每次解析都创建新实例） */
  bind<T>(token: Token<T>, factory: Factory<T>): void {
    this.bindings.set(token, { factory, singleton: false });
  }

  /** 注册单例（只创建一次） */
  singleton<T>(token: Token<T>, factory: Factory<T>): void {
    this.bindings.set(token, { factory, singleton: true });
  }

  /** 注册固定实例 */
  instance<T>(token: Token<T>, value: T): void {
    this.bindings.set(token, { factory: () => value, singleton: true, instance: value });
  }

  /** 解析依赖 */
  resolve<T>(token: Token<T>): T {
    const binding = this.bindings.get(token);
    if (!binding) {
      throw new Error(`No binding found for token: ${String(token)}`);
    }

    if (binding.singleton && 'instance' in binding && binding.instance !== undefined) {
      return binding.instance as T;
    }

    if (this.resolving.has(token)) {
      throw new Error(`Circular dependency detected for: ${String(token)}`);
    }

    this.resolving.add(token);
    try {
      const value = binding.factory(this);
      if (binding.singleton) {
        binding.instance = value;
      }
      return value as T;
    } finally {
      this.resolving.delete(token);
    }
  }

  /** 是否已注册 token */
  has(token: Token<unknown>): boolean {
    return this.bindings.has(token);
  }

  /** 注销 token */
  unbind(token: Token<unknown>): void {
    this.bindings.delete(token);
  }

  /** 创建子容器（继承父容器的绑定，子容器优先） */
  createChild(): DIContainer {
    const child = new DIContainer();
    for (const [token, binding] of this.bindings) {
      child.bindings.set(token, { ...binding });
    }
    return child;
  }
}
