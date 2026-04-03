/**
 * HookEventDispatcher
 *
 * 对应 Claude Code Hook 系统的 5 个生命周期切入点：
 * PreToolUse / PostToolUse / Notification / Stop / SessionEnd
 *
 * 执行注册的 shell 命令钩子，支持 dryRun 模式（测试安全）。
 */

export enum HookEvent {
  PreToolUse = 'PreToolUse',
  PostToolUse = 'PostToolUse',
  Notification = 'Notification',
  Stop = 'Stop',
  SessionEnd = 'SessionEnd',
}

export interface HookDefinition {
  /** 要执行的 shell 命令 */
  command: string;
  /** 超时（ms），默认 30000 */
  timeoutMs?: number;
}

export interface HookResult {
  event: HookEvent;
  command: string;
  context: Record<string, unknown>;
  exitCode?: number;
  stdout?: string;
  stderr?: string;
  dryRun?: boolean;
  error?: string;
}

interface DispatcherOptions {
  /** dryRun 模式：不实际执行命令，仅模拟返回 */
  dryRun?: boolean;
}

interface RegisteredHook extends HookDefinition {
  event: HookEvent;
}

export class HookEventDispatcher {
  private readonly hooks = new Map<HookEvent, HookDefinition[]>();
  private readonly dryRun: boolean;

  constructor(options: DispatcherOptions = {}) {
    this.dryRun = options.dryRun ?? false;
  }

  /** 注册 hook */
  register(event: HookEvent, hook: HookDefinition): void {
    if (!this.hooks.has(event)) this.hooks.set(event, []);
    this.hooks.get(event)!.push({ ...hook });
  }

  /** 清除某个事件的所有 hooks */
  unregisterAll(event: HookEvent): void {
    this.hooks.delete(event);
  }

  /** 某个事件的 hook 数量 */
  hookCount(event: HookEvent): number {
    return this.hooks.get(event)?.length ?? 0;
  }

  /** 所有事件的 hooks 列表 */
  listHooks(): RegisteredHook[] {
    const result: RegisteredHook[] = [];
    for (const [event, hooks] of this.hooks) {
      for (const h of hooks) {
        result.push({ ...h, event });
      }
    }
    return result;
  }

  /** 触发某个生命周期事件 */
  async dispatch(event: HookEvent, context: Record<string, unknown>): Promise<HookResult[]> {
    const hooks = this.hooks.get(event) ?? [];
    if (hooks.length === 0) return [];

    const results: HookResult[] = [];

    for (const hook of hooks) {
      if (this.dryRun) {
        results.push({
          event,
          command: hook.command,
          context,
          dryRun: true,
          exitCode: 0,
          stdout: '',
          stderr: '',
        });
      } else {
        results.push(await this.execute(event, hook, context));
      }
    }

    return results;
  }

  private async execute(
    event: HookEvent,
    hook: HookDefinition,
    context: Record<string, unknown>,
  ): Promise<HookResult> {
    const { exec } = await import('node:child_process');
    const { promisify } = await import('node:util');
    const execAsync = promisify(exec);

    try {
      const { stdout, stderr } = await execAsync(hook.command, {
        timeout: hook.timeoutMs ?? 30000,
        env: {
          ...process.env,
          HOOK_EVENT: event,
          HOOK_CONTEXT: JSON.stringify(context),
        },
      });
      return { event, command: hook.command, context, exitCode: 0, stdout, stderr };
    } catch (err: unknown) {
      const e = err as { code?: number; stdout?: string; stderr?: string; message?: string };
      return {
        event,
        command: hook.command,
        context,
        exitCode: e.code ?? 1,
        stdout: e.stdout ?? '',
        stderr: e.stderr ?? '',
        error: e.message,
      };
    }
  }
}
