/**
 * CommandBus - 命令总线（CQRS 模式）
 *
 * 实现命令-处理器解耦，每个命令类型对应唯一处理器。
 * 适用于 CQRS 架构中的写操作路由。
 */

export interface Command {
  readonly type: string;
}

export type CommandHandler<C extends Command, R = void> = (command: C) => R | Promise<R>;

export class CommandBus {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handlers = new Map<string, CommandHandler<any, any>>();
  private middleware: Array<(command: Command, next: () => unknown) => unknown> = [];

  /** 注册命令处理器（每种命令只能有一个处理器） */
  register<C extends Command, R = void>(type: string, handler: CommandHandler<C, R>): void {
    if (this.handlers.has(type)) {
      throw new Error(`Handler for '${type}' already registered`);
    }
    this.handlers.set(type, handler);
  }

  /** 注销命令处理器 */
  unregister(type: string): void {
    this.handlers.delete(type);
  }

  /** 添加中间件 */
  use(middleware: (command: Command, next: () => unknown) => unknown): void {
    this.middleware.push(middleware);
  }

  /** 分发命令 */
  async execute<R = void>(command: Command): Promise<R> {
    const handler = this.handlers.get(command.type);
    if (!handler) {
      throw new Error(`No handler registered for command '${command.type}'`);
    }

    let index = 0;
    const chain = async (): Promise<unknown> => {
      if (index < this.middleware.length) {
        return this.middleware[index++](command, chain);
      }
      return handler(command);
    };

    return chain() as Promise<R>;
  }

  /** 检查是否有某命令的处理器 */
  hasHandler(type: string): boolean {
    return this.handlers.has(type);
  }
}
