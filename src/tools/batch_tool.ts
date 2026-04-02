/**
 * 第4层：工具层 - BatchTool 并行工具执行
 *
 * 允许 AI 在一次工具调用中并行执行多个子工具
 * 提高效率：多个独立的读取操作可以同时执行
 *
 * 核心职责：
 * - 接收 invocations 数组，每项包含 tool_name 和 input
 * - 并行执行所有子工具（支持同步和异步工具）
 * - 汇总结果，标记每个子调用的成功/失败状态
 * - 禁止嵌套 Batch 调用（防止递归）
 */

import type { Tool, ToolResult } from './base.js';

interface Invocation {
  tool_name: string;
  input: Record<string, unknown>;
}

export class BatchTool implements Tool {
  readonly name = 'Batch';
  readonly description =
    '并行执行多个工具调用。将独立的工具操作打包在一起同时执行，' +
    '提高效率。每个调用需指定 tool_name 和 input。' +
    '不允许嵌套 Batch 调用。';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      invocations: {
        type: 'array' as const,
        description: '要并行执行的工具调用列表',
        items: {
          type: 'object' as const,
          properties: {
            tool_name: {
              type: 'string' as const,
              description: '要调用的工具名称',
            },
            input: {
              type: 'object' as const,
              description: '传递给工具的输入参数',
            },
          },
          required: ['tool_name', 'input'],
        },
      },
    },
    required: ['invocations'],
  };

  private lookupTool: (name: string) => Tool | undefined;

  constructor(lookupTool: (name: string) => Tool | undefined) {
    this.lookupTool = lookupTool;
  }

  isReadOnly(): boolean {
    return true;
  }

  isConcurrencySafe(): boolean {
    return true;
  }

  /**
   * 同步执行：逐个执行子工具（同步 fallback）
   */
  execute(input: Record<string, unknown>): ToolResult {
    const invocations = input.invocations;

    if (!Array.isArray(invocations)) {
      return { content: 'invocations 必须是数组', isError: true };
    }

    if (invocations.length === 0) {
      return { content: '没有要执行的工具调用', isError: false };
    }

    const results: string[] = [];
    const total = invocations.length;

    for (let i = 0; i < total; i++) {
      const inv = invocations[i] as Invocation | undefined;
      results.push(this.executeOne(inv, i, total));
    }

    return {
      content: results.join('\n\n'),
      isError: false,
    };
  }

  /**
   * 异步执行：并行执行所有子工具
   * QueryEngine 会优先调用 executeAsync（如果存在）
   */
  async executeAsync(input: Record<string, unknown>): Promise<ToolResult> {
    const invocations = input.invocations;

    if (!Array.isArray(invocations)) {
      return { content: 'invocations 必须是数组', isError: true };
    }

    if (invocations.length === 0) {
      return { content: '没有要执行的工具调用', isError: false };
    }

    const total = invocations.length;

    // 并行执行所有子工具
    const promises = invocations.map(async (inv: Invocation | undefined, i: number) => {
      return this.executeOneAsync(inv, i, total);
    });

    const results = await Promise.all(promises);

    return {
      content: results.join('\n\n'),
      isError: false,
    };
  }

  /**
   * 同步执行单个子工具
   */
  private executeOne(inv: Invocation | undefined, index: number, total: number): string {
    const label = `[${index + 1}/${total}]`;

    if (!inv || typeof inv !== 'object') {
      return `${label} ERROR: 无效的调用项`;
    }

    const toolName = inv.tool_name;
    if (!toolName || typeof toolName !== 'string') {
      return `${label} ERROR: 缺少 tool_name`;
    }

    // 禁止嵌套 Batch
    if (toolName === 'Batch') {
      return `${label} ${toolName}: ERROR - 不允许嵌套 Batch 调用（防止递归）`;
    }

    const tool = this.lookupTool(toolName);
    if (!tool) {
      return `${label} ${toolName}: ERROR - 工具 ${toolName} 不存在`;
    }

    const toolInput = (inv.input && typeof inv.input === 'object') ? inv.input : {};

    try {
      const result = tool.execute(toolInput);
      const status = result.isError ? 'ERROR' : 'OK';
      return `${label} ${toolName}: ${status}\n${result.content}`;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      return `${label} ${toolName}: ERROR\n${msg}`;
    }
  }

  /**
   * 异步执行单个子工具（优先使用 executeAsync）
   */
  private async executeOneAsync(inv: Invocation | undefined, index: number, total: number): Promise<string> {
    const label = `[${index + 1}/${total}]`;

    if (!inv || typeof inv !== 'object') {
      return `${label} ERROR: 无效的调用项`;
    }

    const toolName = inv.tool_name;
    if (!toolName || typeof toolName !== 'string') {
      return `${label} ERROR: 缺少 tool_name`;
    }

    // 禁止嵌套 Batch
    if (toolName === 'Batch') {
      return `${label} ${toolName}: ERROR - 不允许嵌套 Batch 调用（防止递归）`;
    }

    const tool = this.lookupTool(toolName);
    if (!tool) {
      return `${label} ${toolName}: ERROR - 工具 ${toolName} 不存在`;
    }

    const toolInput = (inv.input && typeof inv.input === 'object') ? inv.input : {};

    try {
      // 优先使用 executeAsync
      const execFn = (tool as any).executeAsync
        ? (tool as any).executeAsync.bind(tool)
        : tool.execute.bind(tool);
      const result: ToolResult = await Promise.resolve(execFn(toolInput));
      const status = result.isError ? 'ERROR' : 'OK';
      return `${label} ${toolName}: ${status}\n${result.content}`;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      return `${label} ${toolName}: ERROR\n${msg}`;
    }
  }
}
