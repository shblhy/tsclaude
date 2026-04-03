/**
 * 第1层：基础设施层 - Interceptor
 *
 * 核心职责：
 * - 请求/响应拦截
 * - 链式处理
 * - AOP 支持
 */

export interface Context<T = any> {
  request: T;
  response?: any;
  metadata: Map<string, any>;
}

export interface Interceptor<T = any> {
  intercept(context: Context<T>, next: () => Promise<void>): Promise<void>;
}

export class InterceptorChain<T = any> {
  private interceptors: Interceptor<T>[] = [];

  use(interceptor: Interceptor<T>): this {
    this.interceptors.push(interceptor);
    return this;
  }

  async execute(request: T): Promise<any> {
    const context: Context<T> = {
      request,
      metadata: new Map(),
    };

    let index = 0;
    const next = async (): Promise<void> => {
      if (index < this.interceptors.length) {
        const interceptor = this.interceptors[index++];
        await interceptor.intercept(context, next);
      }
    };

    await next();
    return context.response;
  }
}
