/**
 * 第3层：业务逻辑层 - 消息路由器
 *
 * 核心职责：
 * - 根据消息类型路由到处理器
 * - 支持中间件
 * - 处理未注册路由
 */

export interface Message {
  type: string;
  content: string;
}

export type RouteHandler = (msg: Message) => Promise<{ handled: boolean }>;
type Middleware = (msg: Message, next: () => Promise<any>) => Promise<any>;

export class MessageRouter {
  private routes = new Map<string, RouteHandler>();
  private middlewares: Middleware[] = [];

  register(type: string, handler: RouteHandler): void {
    this.routes.set(type, handler);
  }

  hasRoute(type: string): boolean {
    return this.routes.has(type);
  }

  use(middleware: Middleware): void {
    this.middlewares.push(middleware);
  }

  async route(msg: Message): Promise<{ handled: boolean }> {
    const handler = this.routes.get(msg.type);
    if (!handler) return { handled: false };

    let index = 0;
    const dispatch = async (): Promise<any> => {
      if (index < this.middlewares.length) {
        const mw = this.middlewares[index++];
        return mw(msg, dispatch);
      }
      return handler(msg);
    };

    return dispatch();
  }
}
