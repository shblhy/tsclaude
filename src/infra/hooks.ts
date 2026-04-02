/**
 * 第5层：基础设施层 - Hooks 引擎
 *
 * 对应 Claude Code 的 hooks 机制
 * 用户可在 settings.json 中配置 shell 命令，在特定事件时自动执行
 *
 * 事件类型：
 * - PreToolUse:   工具调用前触发，可阻止调用（exit 2）
 * - PostToolUse:  工具调用后触发
 * - Notification: 通知事件触发
 * - Stop:         会话结束时触发
 */
import { exec } from 'node:child_process';

export type HookEventType = 'PreToolUse' | 'PostToolUse' | 'Notification' | 'Stop';

/** 单个 hook 配置 */
export interface HookDef {
  /** 要执行的 shell 命令 */
  command: string;
  /** 超时毫秒数，默认 10000 */
  timeout?: number;
  /** 匹配条件：只在满足条件时触发 */
  matcher?: {
    toolName?: string;
  };
}

/** hooks 配置（settings.json 中的 hooks 字段） */
export interface HooksConfig {
  PreToolUse?: HookDef[];
  PostToolUse?: HookDef[];
  Notification?: HookDef[];
  Stop?: HookDef[];
}

/** hook 事件数据 */
export interface HookEvent {
  /** 工具名（PreToolUse/PostToolUse） */
  tool?: string;
  /** 工具输入参数 */
  input?: Record<string, unknown>;
  /** 工具输出（PostToolUse） */
  output?: string;
  /** 通知消息（Notification） */
  message?: string;
  /** 停止原因（Stop） */
  reason?: string;
}

/** 单个 hook 执行结果 */
export interface HookResult {
  exitCode: number;
  stdout?: string;
  stderr?: string;
  /** exit 2 表示阻止 */
  blocked: boolean;
  /** 是否超时 */
  timedOut: boolean;
}

const DEFAULT_TIMEOUT = 10_000;

export class HooksEngine {
  private config: HooksConfig;

  constructor(config: HooksConfig) {
    this.config = config;
  }

  /**
   * 执行指定事件类型的所有 hooks
   * 返回每个 hook 的执行结果
   * 如果某个 hook 返回 exit 2（blocked），后续 hooks 不执行
   */
  async run(eventType: HookEventType, event: HookEvent): Promise<HookResult[]> {
    const hooks = this.config[eventType];
    if (!hooks || hooks.length === 0) return [];

    const results: HookResult[] = [];

    for (const hook of hooks) {
      // 检查 matcher
      if (hook.matcher?.toolName && event.tool !== hook.matcher.toolName) {
        continue;
      }

      const result = await this.execHook(hook, eventType, event);
      results.push(result);

      // 阻止时停止后续 hooks
      if (result.blocked) break;
    }

    return results;
  }

  /** 执行单个 hook */
  private execHook(hook: HookDef, eventType: HookEventType, event: HookEvent): Promise<HookResult> {
    const timeout = hook.timeout ?? DEFAULT_TIMEOUT;

    // 构建环境变量
    const env: Record<string, string> = {
      ...process.env as Record<string, string>,
      HOOK_EVENT: eventType,
      HOOK_TOOL_NAME: event.tool ?? '',
      HOOK_TOOL_INPUT: event.input ? JSON.stringify(event.input) : '',
      HOOK_TOOL_OUTPUT: event.output ?? '',
      HOOK_MESSAGE: event.message ?? '',
      HOOK_STOP_REASON: event.reason ?? '',
    };

    return new Promise<HookResult>((resolve) => {
      const child = exec(hook.command, { env, timeout }, (error, stdout, stderr) => {
        const exitCode = error ? (error as any).code ?? 1 : 0;
        const timedOut = error ? (error as any).killed === true : false;

        resolve({
          exitCode,
          stdout: stdout || undefined,
          stderr: stderr || undefined,
          blocked: exitCode === 2,
          timedOut,
        });
      });
    });
  }
}
