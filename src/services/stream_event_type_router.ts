/**
 * 第3层：业务逻辑层 - StreamEventTypeRouter
 *
 * 核心职责：
 * - 将 LLM 流式事件按 type 字段分发到对应处理器
 * - 支持同一类型注册多个处理器
 * - 支持通配符处理器（onAny）
 * - 追踪已路由和被丢弃的事件数
 */

type StreamEvent = { type: string; [key: string]: unknown };
type EventHandler = (event: StreamEvent) => void;

export class StreamEventTypeRouter {
  private handlers = new Map<string, Set<EventHandler>>();
  private wildcardHandlers = new Set<EventHandler>();
  private _routedCount = 0;
  private _droppedCount = 0;

  /**
   * 注册指定类型的事件处理器
   */
  on(type: string, handler: EventHandler): void {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set());
    }
    this.handlers.get(type)!.add(handler);
  }

  /**
   * 注销指定类型的事件处理器
   */
  off(type: string, handler: EventHandler): void {
    this.handlers.get(type)?.delete(handler);
  }

  /**
   * 注册通配符处理器，接收所有类型的事件
   */
  onAny(handler: EventHandler): void {
    this.wildcardHandlers.add(handler);
  }

  /**
   * 分发事件到对应处理器
   */
  route(event: StreamEvent): void {
    const typeHandlers = this.handlers.get(event.type);
    const hasHandlers =
      (typeHandlers && typeHandlers.size > 0) || this.wildcardHandlers.size > 0;

    if (!hasHandlers) {
      this._droppedCount++;
      return;
    }

    if (typeHandlers) {
      for (const h of typeHandlers) h(event);
      this._routedCount++;
    }

    for (const h of this.wildcardHandlers) h(event);
  }

  /**
   * 已成功路由（至少有一个类型处理器）的事件数
   */
  routedCount(): number {
    return this._routedCount;
  }

  /**
   * 无处理器而被丢弃的事件数
   */
  droppedCount(): number {
    return this._droppedCount;
  }

  /**
   * 清除所有处理器和计数
   */
  clear(): void {
    this.handlers.clear();
    this.wildcardHandlers.clear();
    this._routedCount = 0;
    this._droppedCount = 0;
  }
}
