/**
 * 第3层：业务逻辑层 - 流式事件路由分发器
 *
 * 对应 Claude Code 的流式 SSE 事件分发机制。
 * 按 event.type 路由到已注册的处理器，支持多监听器、取消注册、清空。
 */

/** 流式事件联合类型 */
export type StreamingEvent =
  | { type: 'text_delta'; text: string }
  | { type: 'thinking_delta'; thinking: string }
  | { type: 'tool_use_start'; name: string; id: string }
  | { type: 'tool_use_delta'; partial_json: string }
  | { type: 'tool_use_stop' }
  | { type: 'message_stop' }
  | { type: string; [key: string]: unknown };

type EventPayload<E extends StreamingEvent, T extends string> =
  E extends { type: T } ? Omit<E, 'type'> : never;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyHandler = (...args: any[]) => void;

/** 各事件类型的处理器签名 */
function extractPayload(event: StreamingEvent): unknown {
  const { type: _, ...rest } = event as Record<string, unknown>;
  // 若 payload 只有一个字段，直接传值；否则传 rest 对象
  const keys = Object.keys(rest);
  if (keys.length === 0) return undefined;
  if (keys.length === 1) return rest[keys[0]];
  return rest;
}

export class StreamingEventRouter {
  private handlers = new Map<string, Set<AnyHandler>>();
  private _dispatchedCount = 0;

  /** 注册事件处理器 */
  on(eventType: string, handler: AnyHandler): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }
    this.handlers.get(eventType)!.add(handler);
  }

  /** 取消特定处理器 */
  off(eventType: string, handler: AnyHandler): void {
    this.handlers.get(eventType)?.delete(handler);
  }

  /** 清空某事件类型的所有处理器 */
  clear(eventType: string): void {
    this.handlers.delete(eventType);
  }

  /** 分发事件：按 type 路由到已注册处理器 */
  dispatch(event: StreamingEvent): void {
    this._dispatchedCount++;
    const set = this.handlers.get(event.type);
    if (!set || set.size === 0) return;

    const payload = extractPayload(event);
    for (const handler of set) {
      if (payload === undefined) {
        handler();
      } else {
        handler(payload);
      }
    }
  }

  /** 已分发的事件总数 */
  get dispatchedCount(): number {
    return this._dispatchedCount;
  }
}
