/**
 * AgentModeDetector - Agent 执行模式检测器
 *
 * 对应 Claude Code 的 6 种权限模式
 * 检测当前运行模式并提供各模式的行为特征查询
 */

export enum AgentMode {
  Default = 'default',
  AcceptEdits = 'acceptEdits',
  Plan = 'plan',
  BypassPermissions = 'bypassPermissions',
  Auto = 'auto',
  DontAsk = 'dontAsk',
}

const VALID_MODES = new Set(Object.values(AgentMode));

/** 允许文件写入的模式 */
const FILE_WRITE_MODES = new Set([
  AgentMode.AcceptEdits,
  AgentMode.BypassPermissions,
  AgentMode.Auto,
]);

/** 需要用户确认 Bash 命令的模式 */
const BASH_CONFIRM_MODES = new Set([
  AgentMode.Default,
  AgentMode.AcceptEdits,
  AgentMode.DontAsk,
]);

/** 只读模式（不执行任何写操作） */
const READ_ONLY_MODES = new Set([AgentMode.Plan]);

export interface AgentModeConfig {
  mode?: string;
}

export class AgentModeDetector {
  detect(config: AgentModeConfig): AgentMode {
    const mode = config.mode;
    if (!mode) return AgentMode.Default;
    if (VALID_MODES.has(mode as AgentMode)) return mode as AgentMode;
    return AgentMode.Default;
  }

  allowsFileWrites(mode: AgentMode): boolean {
    return FILE_WRITE_MODES.has(mode);
  }

  requiresBashConfirmation(mode: AgentMode): boolean {
    return BASH_CONFIRM_MODES.has(mode);
  }

  isReadOnly(mode: AgentMode): boolean {
    return READ_ONLY_MODES.has(mode);
  }

  availableModes(): AgentMode[] {
    return Object.values(AgentMode);
  }
}
