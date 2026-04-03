/**
 * HookEventFilter - Hook 事件过滤器
 *
 * 对 Hook 事件流（PreToolUse、PostToolUse、Stop 等）进行类型/会话/工具名过滤，
 * 用于 Hook 执行前的事件路由分发，对应 Claude Code hook_event_dispatcher 的过滤层。
 */

export interface HookEvent {
  type: string;
  toolName: string | undefined;
  sessionId: string;
  [key: string]: unknown;
}

export class HookEventFilter {
  /** 按事件类型过滤 */
  byType(events: HookEvent[], type: string): HookEvent[] {
    return events.filter(e => e.type === type);
  }

  /** 按会话 id 过滤 */
  bySession(events: HookEvent[], sessionId: string): HookEvent[] {
    return events.filter(e => e.sessionId === sessionId);
  }

  /** 按工具名过滤（包括 undefined 匹配） */
  byToolName(events: HookEvent[], toolName: string | undefined): HookEvent[] {
    return events.filter(e => e.toolName === toolName);
  }

  /** 排除指定类型的事件 */
  excludeType(events: HookEvent[], type: string): HookEvent[] {
    return events.filter(e => e.type !== type);
  }

  /** 去除连续重复事件（按 type + toolName 判断） */
  deduplicate(events: HookEvent[]): HookEvent[] {
    const result: HookEvent[] = [];
    for (const event of events) {
      const last = result[result.length - 1];
      if (!last || last.type !== event.type || last.toolName !== event.toolName) {
        result.push(event);
      }
    }
    return result;
  }
}
