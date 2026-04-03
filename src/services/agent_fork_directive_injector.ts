/**
 * 第3层：业务逻辑层 - Agent Fork 指令注入器
 *
 * 对应 Claude Code 的 Agent fork 机制（参考 cli.js Qm8 工具的 forkContextMessages 注入）：
 * - 子 Agent 启动时，在消息列表头部插入 fork_directive 消息
 * - 防止子 Agent 递归创建更深的子 Agent
 * - 支持自定义 directiveText 和 agentType 描述
 */

/** 识别 fork 指令消息的标记标签 */
export const FORK_DIRECTIVE_TAG = '<fork_directive>';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/** inject() 的可选配置 */
export interface ForkDirectiveOptions {
  /** 自定义指令文本（覆盖默认文本） */
  directiveText?: string;
}

/** buildDirectiveText() 的可选配置 */
export interface BuildDirectiveOptions {
  /** Agent 类型名称，如 'Explore'、'Plan' */
  agentType?: string;
}

/**
 * AgentForkDirectiveInjector
 *
 * 职责：
 * 1. 在子 Agent 消息列表开头注入 fork_directive 消息（防递归）
 * 2. 检测消息列表中是否已存在指令
 * 3. 剥离 fork_directive 消息（用于父 Agent 读取子 Agent 响应）
 */
export class AgentForkDirectiveInjector {
  /**
   * 向消息列表注入 fork 指令消息。
   * 若列表中已有 fork_directive，直接返回原列表（不变）。
   * 不修改原始数组。
   */
  inject(messages: Message[], opts: ForkDirectiveOptions = {}): Message[] {
    if (this.hasDirective(messages)) {
      return messages;
    }
    const directiveText =
      opts.directiveText ?? this.buildDirectiveText();
    const directiveMessage: Message = {
      role: 'user',
      content: `${FORK_DIRECTIVE_TAG} ${directiveText}`,
    };
    return [directiveMessage, ...messages];
  }

  /**
   * 检查消息列表中是否已存在 fork_directive 标记。
   */
  hasDirective(messages: Message[]): boolean {
    return messages.some(m => m.content.includes(FORK_DIRECTIVE_TAG));
  }

  /**
   * 剥离包含 fork_directive 标记的消息，返回清洁消息列表。
   * 不修改原始数组。
   */
  strip(messages: Message[]): Message[] {
    return messages.filter(m => !m.content.includes(FORK_DIRECTIVE_TAG));
  }

  /**
   * 构建 fork 指令文本。
   */
  buildDirectiveText(opts: BuildDirectiveOptions = {}): string {
    const agentDesc = opts.agentType ? ` (${opts.agentType})` : '';
    return (
      `You are a subagent${agentDesc}. ` +
      'Do not spawn further subagents or fork the conversation. ' +
      'Complete the assigned task directly and return results to the parent agent.'
    );
  }
}
