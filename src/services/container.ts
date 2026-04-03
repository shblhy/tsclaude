/**
 * 第3层：业务逻辑层 - 依赖注入容器
 *
 * 核心职责：
 * - 服务注册
 * - 依赖解析
 * - 生命周期管理
 */

export type Factory<T> = (container: Container) => T;

export interface ServiceOptions {
  lifetime?: 'singleton' | 'transient';
}

interface ServiceRegistration<T = any> {
  factory: Factory<T>;
  lifetime: 'singleton' | 'transient';
  instance?: T;
}

export class Container {
  private services = new Map<string, ServiceRegistration>();

  register<T>(
    name: string,
    factory: Factory<T>,
    options: ServiceOptions = {}
  ): void {
    this.services.set(name, {
      factory,
      lifetime: options.lifetime ?? 'singleton',
    });
  }

  resolve<T>(name: string): T {
    const registration = this.services.get(name);

    if (!registration) {
      throw new Error(`Service '${name}' is not registered`);
    }

    if (registration.lifetime === 'singleton') {
      if (!registration.instance) {
        registration.instance = registration.factory(this);
      }
      return registration.instance as T;
    }

    return registration.factory(this) as T;
  }

  has(name: string): boolean {
    return this.services.has(name);
  }

  clear(): void {
    this.services.clear();
  }
}
