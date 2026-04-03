/**
 * AgentCapabilityMatrix - Agent 能力矩阵
 *
 * 对应 Claude Code 的 5 种内置 Agent 类型能力声明：
 * - general-purpose: 全功能通用 Agent
 * - Explore: 只读探索 Agent
 * - Plan: 规划模式 Agent（只读，生成计划）
 * - statusline-setup: 状态行配置 Agent
 * - magic-docs: 文档生成 Agent
 *
 * 能力矩阵描述每种 Agent 的：
 * - 允许使用的工具列表
 * - 支持的执行模式（前台/后台/Teammate）
 * - 是否只读
 * - 是否支持 worktree 隔离
 * - 是否可以 fork 子 Agent
 * - 默认权限模式
 */

/** Agent 类型枚举 */
export enum AgentType {
  GeneralPurpose = 'general-purpose',
  Explore = 'Explore',
  Plan = 'Plan',
  StatuslineSetup = 'statusline-setup',
  MagicDocs = 'magic-docs',
}

/** 执行模式 */
export enum ExecutionMode {
  Foreground = 'foreground',
  Background = 'background',
  Teammate = 'teammate',
}

/** 权限模式 */
export type PermissionMode = 'default' | 'acceptEdits' | 'plan' | 'bypassPermissions' | 'dontAsk' | 'auto';

/** Agent 能力声明 */
export interface AgentCapability {
  agentType: AgentType;
  description: string;
  /** 允许的工具名称列表 */
  allowedTools: string[];
  /** 支持的执行模式 */
  supportedModes: ExecutionMode[];
  /** 是否只读（不执行写操作） */
  isReadOnly: boolean;
  /** 是否支持 git worktree 隔离 */
  supportsWorktreeIsolation: boolean;
  /** 是否可以 fork 子 Agent */
  canForkSubAgents: boolean;
  /** 默认权限模式 */
  defaultPermissionMode: PermissionMode;
  /** 最大上下文消息数 */
  maxContextMessages?: number;
}

/** 所有读取工具 */
const READ_TOOLS = ['Read', 'Glob', 'Grep', 'ListFiles'];

/** 所有写入工具 */
const WRITE_TOOLS = ['Write', 'Edit', 'MultiEdit'];

/** 所有执行工具 */
const EXEC_TOOLS = ['Bash', 'Task', 'Agent'];

/** 所有网络工具 */
const WEB_TOOLS = ['WebFetch', 'WebSearch'];

/** 完整工具集 */
const ALL_TOOLS = [...READ_TOOLS, ...WRITE_TOOLS, ...EXEC_TOOLS, ...WEB_TOOLS, 'NotebookEdit', 'TodoWrite'];

/** 内置 Agent 能力配置表 */
const BUILT_IN_CAPABILITIES: AgentCapability[] = [
  {
    agentType: AgentType.GeneralPurpose,
    description: 'Full-capability general-purpose agent for any development task',
    allowedTools: ALL_TOOLS,
    supportedModes: [ExecutionMode.Foreground, ExecutionMode.Background, ExecutionMode.Teammate],
    isReadOnly: false,
    supportsWorktreeIsolation: true,
    canForkSubAgents: true,
    defaultPermissionMode: 'default',
  },
  {
    agentType: AgentType.Explore,
    description: 'Read-only exploration agent for codebase analysis without modifications',
    allowedTools: [...READ_TOOLS, ...WEB_TOOLS],
    supportedModes: [ExecutionMode.Foreground, ExecutionMode.Background],
    isReadOnly: true,
    supportsWorktreeIsolation: false,
    canForkSubAgents: false,
    defaultPermissionMode: 'dontAsk',
    maxContextMessages: 50,
  },
  {
    agentType: AgentType.Plan,
    description: 'Planning agent that generates implementation plans without executing changes',
    allowedTools: [...READ_TOOLS],
    supportedModes: [ExecutionMode.Foreground],
    isReadOnly: true,
    supportsWorktreeIsolation: false,
    canForkSubAgents: false,
    defaultPermissionMode: 'plan',
    maxContextMessages: 30,
  },
  {
    agentType: AgentType.StatuslineSetup,
    description: 'Status line configuration agent for terminal prompt setup',
    allowedTools: [...READ_TOOLS, ...WRITE_TOOLS, 'Bash'],
    supportedModes: [ExecutionMode.Foreground],
    isReadOnly: false,
    supportsWorktreeIsolation: false,
    canForkSubAgents: false,
    defaultPermissionMode: 'acceptEdits',
    maxContextMessages: 20,
  },
  {
    agentType: AgentType.MagicDocs,
    description: 'Documentation generation agent for creating and updating project docs',
    allowedTools: [...READ_TOOLS, ...WRITE_TOOLS, ...WEB_TOOLS],
    supportedModes: [ExecutionMode.Foreground, ExecutionMode.Background],
    isReadOnly: false,
    supportsWorktreeIsolation: true,
    canForkSubAgents: false,
    defaultPermissionMode: 'acceptEdits',
  },
];

/**
 * AgentCapabilityMatrix
 *
 * 查询各 Agent 类型的能力配置。
 */
export class AgentCapabilityMatrix {
  private readonly capabilities: Map<AgentType, AgentCapability>;

  constructor() {
    this.capabilities = new Map(
      BUILT_IN_CAPABILITIES.map(cap => [cap.agentType, cap])
    );
  }

  /** 获取指定类型的 Agent 能力声明 */
  getCapability(agentType: AgentType): AgentCapability | null {
    return this.capabilities.get(agentType) ?? null;
  }

  /** 获取所有内置 Agent 能力列表 */
  getAllCapabilities(): AgentCapability[] {
    return [...this.capabilities.values()];
  }

  /** 检查指定 Agent 是否允许使用某工具 */
  isToolAllowed(agentType: AgentType, toolName: string): boolean {
    const cap = this.getCapability(agentType);
    if (!cap) return false;
    return cap.allowedTools.includes(toolName);
  }

  /** 检查指定 Agent 是否支持某执行模式 */
  canRunInMode(agentType: AgentType, mode: ExecutionMode): boolean {
    const cap = this.getCapability(agentType);
    if (!cap) return false;
    return cap.supportedModes.includes(mode);
  }
}
