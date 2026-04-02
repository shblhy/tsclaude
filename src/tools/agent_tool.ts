/**
 * 第4层：工具层 - Agent 子代理工具
 *
 * 对应 Claude Code 的 src/tools/AgentTool/
 *
 * 功能：
 * - 启动子代理（subagent）进行独立研究或探索
 * - 避免主对话上下文被大量搜索结果撑爆
 * - 支持不同类型：Research（通用研究）、Explore（代码库探索）
 * - 子代理只能使用只读工具（Read, Glob, Grep 等）
 */
import type { Tool, ToolResult } from './base.js';

type AgentHandler = (prompt: string, subagentType: string) => Promise<string>;

export class AgentTool implements Tool {
  readonly name = 'Agent';
  readonly description =
    '启动子代理进行独立研究或代码库探索，避免撑爆主对话上下文。' +
    '子代理只能使用只读工具（Read/Glob/Grep 等），适合并行搜索和深度分析。';
  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      prompt: {
        type: 'string',
        description: '子代理要执行的任务描述',
      },
      subagent_type: {
        type: 'string',
        enum: ['Research', 'Explore'],
        description: '子代理类型：Research（通用研究）或 Explore（代码库探索），默认 Research',
      },
    },
    required: ['prompt'],
  };

  private handler: AgentHandler | null = null;

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return true; }

  /** 设置子代理执行回调（由 REPL 层注入） */
  setHandler(handler: AgentHandler): void {
    this.handler = handler;
  }

  describeAction(input: Record<string, unknown>): string {
    const type = String(input['subagent_type'] || 'Research');
    const prompt = String(input['prompt'] || '').slice(0, 80);
    return `Agent[${type}]: ${prompt}`;
  }

  execute(input: Record<string, unknown>): ToolResult {
    const prompt = String(input['prompt'] || '').trim();
    if (!prompt) {
      return { content: '错误: prompt 不能为空', isError: true };
    }
    if (!this.handler) {
      return { content: '[Agent 子代理未配置处理器，请在 REPL 中使用]', isError: false };
    }
    // Sync fallback - return a marker; QueryEngine should use executeAsync
    return { content: '[请使用 executeAsync 调用 Agent 工具]', isError: false };
  }

  /** 异步执行：调用注入的 handler 回调 */
  async executeAsync(input: Record<string, unknown>): Promise<ToolResult> {
    const prompt = String(input['prompt'] || '').trim();
    if (!prompt) {
      return { content: '错误: prompt 不能为空', isError: true };
    }
    const subagentType = String(input['subagent_type'] || 'Research');

    if (!this.handler) {
      return { content: '[Agent 子代理未配置处理器]', isError: false };
    }

    try {
      const result = await this.handler(prompt, subagentType);
      return { content: result, isError: false };
    } catch (e: any) {
      return { content: `子代理执行失败: ${e.message}`, isError: true };
    }
  }
}
