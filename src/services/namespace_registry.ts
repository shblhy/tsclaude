/**
 * NamespaceRegistry - 命名空间注册表
 *
 * 泛型键值注册表，按命名空间组织条目。
 * 支持跨命名空间隔离、批量查询、注销操作。
 */
export class NamespaceRegistry<T> {
  private namespaces: Map<string, Map<string, T>> = new Map();

  register(namespace: string, key: string, value: T): void {
    if (!this.namespaces.has(namespace)) {
      this.namespaces.set(namespace, new Map());
    }
    this.namespaces.get(namespace)!.set(key, value);
  }

  get(namespace: string, key: string): T | undefined {
    return this.namespaces.get(namespace)?.get(key);
  }

  has(namespace: string, key: string): boolean {
    return this.namespaces.get(namespace)?.has(key) ?? false;
  }

  unregister(namespace: string, key: string): void {
    this.namespaces.get(namespace)?.delete(key);
  }

  getNamespace(namespace: string): Record<string, T> {
    const ns = this.namespaces.get(namespace);
    if (!ns) return {};
    return Object.fromEntries(ns.entries());
  }

  listNamespaces(): string[] {
    return Array.from(this.namespaces.keys());
  }
}
