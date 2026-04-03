/**
 * 第1层：基础设施层 - Mediator
 *
 * 核心职责：
 * - 中介者模式
 * - 协调组件间通信
 */

export class Mediator {
  constructor(private handler: (sender: string, message: string) => void) {}

  notify(sender: string, message: string): void {
    this.handler(sender, message);
  }
}
