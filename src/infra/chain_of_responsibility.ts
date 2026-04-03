/**
 * 第1层：基础设施层 - ChainOfResponsibility
 *
 * 核心职责：
 * - 责任链模式
 * - 请求沿链传递
 */

export type Handler<T> = (value: T, next: () => Promise<void>) => Promise<void>;

export class ChainOfResponsibility<T> {
  private handlers: Handler<T>[] = [];

  add(handler: Handler<T>): void {
    this.handlers.push(handler);
  }

  async handle(value: T): Promise<void> {
    await this.execute(value, 0);
  }

  private async execute(value: T, index: number): Promise<void> {
    if (index >= this.handlers.length) return;
    await this.handlers[index](value, () => this.execute(value, index + 1));
  }
}
