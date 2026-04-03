/**
 * 第1层：基础设施层 - Middleware
 *
 * 核心职责：
 * - 中间件链模式
 * - 支持异步处理
 * - 洋葱模型执行
 */

export interface Context<T> {
  value: T;
}

export type Next = () => Promise<void>;

export type MiddlewareFn<T, R> = (ctx: Context<T>, next: Next) => Promise<void>;

export class Middleware<T, R> {
  private handlers: MiddlewareFn<T, R>[] = [];

  use(fn: MiddlewareFn<T, R>): void {
    this.handlers.push(fn);
  }

  async execute(value: T): Promise<R> {
    const ctx: Context<T> = { value };
    await this.compose(ctx, 0);
    return ctx.value as unknown as R;
  }

  private async compose(ctx: Context<T>, index: number): Promise<void> {
    if (index >= this.handlers.length) return;

    const handler = this.handlers[index];
    await handler(ctx, () => this.compose(ctx, index + 1));
  }
}
