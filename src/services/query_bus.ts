/**
 * QueryBus - 查询总线（CQRS 模式）
 *
 * 实现查询-处理器解耦，每个查询类型对应唯一处理器。
 * 查询是只读操作，与命令总线的写操作区分。
 */

export interface Query {
  readonly type: string;
}

export type QueryHandler<Q extends Query, R> = (query: Q) => R | Promise<R>;

export class QueryBus {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handlers = new Map<string, QueryHandler<any, any>>();

  /** 注册查询处理器 */
  register<Q extends Query, R>(type: string, handler: QueryHandler<Q, R>): void {
    if (this.handlers.has(type)) {
      throw new Error(`Handler for query '${type}' already registered`);
    }
    this.handlers.set(type, handler);
  }

  /** 注销查询处理器 */
  unregister(type: string): void {
    this.handlers.delete(type);
  }

  /** 执行查询并返回结果 */
  async ask<R>(query: Query): Promise<R> {
    const handler = this.handlers.get(query.type);
    if (!handler) {
      throw new Error(`No handler registered for query '${query.type}'`);
    }
    return handler(query) as Promise<R>;
  }

  /** 检查是否有某查询的处理器 */
  hasHandler(type: string): boolean {
    return this.handlers.has(type);
  }

  /** 获取所有已注册的查询类型 */
  registeredTypes(): string[] {
    return Array.from(this.handlers.keys());
  }
}
