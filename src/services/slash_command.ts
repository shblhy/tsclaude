/**
 * 第3层：服务层 - Slash Command 解析器 + Plan Mode 管理器
 *
 * 对应 Claude Code 的 src/utils/slashCommandParsing.ts + plan mode
 *
 * 核心职责：
 * - 解析以 / 开头的命令输入
 * - 提取命令名、参数、是否为 MCP 命令
 * - 管理 plan/normal 模式切换
 * - 提供 plan 模式下的系统提示
 */

export type ParsedSlashCommand = {
  commandName: string;
  args: string;
  isMcp: boolean;
};

/**
 * 解析 slash command 输入
 *
 * 支持格式：
 * - /command args        → { commandName: "command", args: "args", isMcp: false }
 * - /mcp:tool (MCP) args → { commandName: "mcp:tool (MCP)", args: "args", isMcp: true }
 * - /command              → { commandName: "command", args: "", isMcp: false }
 *
 * 返回 null 如果输入不是合法的 slash command
 */
export function parseSlashCommand(input: string): ParsedSlashCommand | null {
  const trimmed = input.trim();
  if (!trimmed || !trimmed.startsWith('/')) return null;

  const withoutSlash = trimmed.slice(1);
  if (!withoutSlash) return null;

  // MCP 命令格式: mcp:tool (MCP) args
  const mcpMatch = withoutSlash.match(
    /^(mcp:\S+\s+\(MCP\))\s*(.*)?$/,
  );
  if (mcpMatch) {
    return {
      commandName: mcpMatch[1]!,
      args: (mcpMatch[2] ?? '').trim(),
      isMcp: true,
    };
  }

  // 普通命令格式: command-name args
  const normalMatch = withoutSlash.match(/^([a-zA-Z][\w-]*)\s*(.*)?$/);
  if (!normalMatch) return null;

  return {
    commandName: normalMatch[1]!,
    args: (normalMatch[2] ?? '').trim(),
    isMcp: false,
  };
}

/**
 * Plan Mode 管理器
 *
 * 管理 plan/normal 两种对话模式。
 * plan 模式下 AI 只讨论方案而不直接执行操作。
 */
export class PlanModeManager {
  private _active = false;

  isActive(): boolean {
    return this._active;
  }

  getMode(): 'plan' | 'normal' {
    return this._active ? 'plan' : 'normal';
  }

  enable(): void {
    this._active = true;
  }

  disable(): void {
    this._active = false;
  }

  toggle(): void {
    this._active = !this._active;
  }

  reset(): void {
    this._active = false;
  }

  /**
   * 返回 plan 模式下追加到系统提示的内容
   * normal 模式返回空字符串
   */
  getSystemPromptAddition(): string {
    if (!this._active) return '';
    return (
      '你当前处于计划(plan)模式。在此模式下，请只讨论方案和计划，' +
      '不要直接执行任何操作或修改文件。与用户讨论最佳方案后，' +
      '用户会切换回 normal 模式来执行操作。'
    );
  }

  /**
   * 格式化当前模式状态，用于 UI 显示
   */
  formatStatus(): string {
    return this._active
      ? '[plan 模式] 仅讨论计划，不执行操作'
      : '[normal 模式]';
  }
}
