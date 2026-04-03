/**
 * 第1层：基础设施层 - Visitor
 *
 * 核心职责：
 * - 访问者模式
 * - 分离算法与数据结构
 */

export interface VisitorInterface<T> {
  visit(element: T): void;
}

export class Visitor<T> implements VisitorInterface<T> {
  constructor(private handler: VisitorInterface<T>) {}

  visit(element: T): void {
    this.handler.visit(element);
  }
}
