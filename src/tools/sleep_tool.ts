/**
 * 第4层：工具层 - Sleep 工具
 *
 * 对应 Claude Code 的 SleepTool
 * 让 AI 能等待指定时间，用于：
 * - 等待后台进程完成
 * - API 限速场景下的重试间隔
 * - 轮询等待外部状态变化
 */
import type { Tool, ToolResult } from './base.js';

const MAX_SECONDS = 300; // 最大等待 5 分钟

export class SleepTool implements Tool {
  readonly name = 'Sleep';
  readonly description =
    'Wait for a specified number of seconds before continuing. ' +
    'Use when you need to pause execution, e.g., waiting for a background process, ' +
    'rate limiting, or polling. Maximum wait time is 300 seconds (5 minutes).';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      seconds: {
        type: 'number',
        description: 'Number of seconds to wait (0.1 to 300)',
      },
    },
    required: ['seconds'],
  };

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return true; }

  /** 同步版本：仅做参数校验 */
  execute(input: Record<string, unknown>): ToolResult {
    const seconds = Number(input['seconds']);

    if (isNaN(seconds) || seconds <= 0) {
      return { content: '等待时间必须是大于 0 的数字', isError: true };
    }

    if (seconds > MAX_SECONDS) {
      return { content: `等待时间不能超过 ${MAX_SECONDS} 秒`, isError: true };
    }

    // 同步版本无法真正等待，返回提示
    return { content: `将等待 ${seconds} 秒`, isError: false };
  }

  /** 异步版本：实际执行等待 */
  async executeAsync(input: Record<string, unknown>): Promise<ToolResult> {
    const seconds = Number(input['seconds']);

    if (isNaN(seconds) || seconds <= 0) {
      return { content: '等待时间必须是大于 0 的数字', isError: true };
    }

    if (seconds > MAX_SECONDS) {
      return { content: `等待时间不能超过 ${MAX_SECONDS} 秒`, isError: true };
    }

    await new Promise(resolve => setTimeout(resolve, seconds * 1000));

    return {
      content: `已等待 ${seconds} 秒`,
      isError: false,
    };
  }
}
