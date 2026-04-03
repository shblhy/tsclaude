/**
 * 第3层：业务逻辑层 - Hook 生命周期管理器
 *
 * 对应 Claude Code 的 Hook 系统（hook_system.ts 精华层）。
 * 5 个生命周期切入点：
 *   - PreToolUse：工具执行前
 *   - PostToolUse：工具执行后
 *   - Notification：系统通知时
 *   - Stop：对话结束时
 *   - SessionEnd：会话终止时
 *
 * 职责：
 * 1. 注册/注销 Hook 定义
 * 2. 查询指定切入点的 Hook 列表
 * 3. 构建执行 Hook 时注入的环境变量
 */

/** 5 个生命周期切入点枚举 */
export enum HookPoint {
  PreToolUse = 'PreToolUse',
  PostToolUse = 'PostToolUse',
  Notification = 'Notification',
  Stop = 'Stop',
  SessionEnd = 'SessionEnd',
}

/** Hook 定义 */
export interface HookDefinition {
  /** 切入点 */
  point: HookPoint;
  /** 要执行的 shell 命令 */
  command: string;
  /** 可选超时（毫秒） */
  timeoutMs?: number;
}

/** buildEnv 的事件上下文 */
export interface HookEvent {
  /** 工具名称（PreToolUse / PostToolUse 适用） */
  toolName?: string;
  /** 工具输入的 JSON 字符串 */
  toolInput?: string;
  /** 工具退出码（PostToolUse 适用） */
  exitCode?: number;
  /** 通知消息（Notification 适用） */
  message?: string;
  [key: string]: unknown;
}

export class HookLifecycleManager {
  private readonly registry = new Map<HookPoint, HookDefinition[]>();

  constructor() {
    // 预初始化所有切入点
    for (const point of Object.values(HookPoint)) {
      this.registry.set(point as HookPoint, []);
    }
  }

  /** 注册一个 Hook 定义 */
  register(def: HookDefinition): void {
    this.registry.get(def.point)!.push(def);
  }

  /** 获取指定切入点的所有 Hook（保持注册顺序） */
  getHooks(point: HookPoint): HookDefinition[] {
    return [...(this.registry.get(point) ?? [])];
  }

  /** 注销指定切入点的所有 Hook */
  unregisterAll(point: HookPoint): void {
    this.registry.set(point, []);
  }

  /**
   * 构建执行 Hook 命令时注入的环境变量。
   * 始终包含 CLAUDE_HOOK_POINT。
   * 根据切入点注入额外变量。
   */
  buildEnv(point: HookPoint, event: HookEvent): Record<string, string> {
    const env: Record<string, string> = {
      CLAUDE_HOOK_POINT: point,
    };

    if (event.toolName != null) {
      env['CLAUDE_TOOL_NAME'] = event.toolName;
    }
    if (event.toolInput != null) {
      env['CLAUDE_TOOL_INPUT'] = event.toolInput;
    }
    if (event.exitCode != null) {
      env['CLAUDE_TOOL_EXIT_CODE'] = String(event.exitCode);
    }
    if (event.message != null) {
      env['CLAUDE_NOTIFICATION_MESSAGE'] = event.message;
    }

    return env;
  }
}
