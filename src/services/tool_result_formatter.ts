/**
 * 第3层：服务层 - 工具结果格式化器
 *
 * 将工具调用结果格式化为用户友好的展示：
 * - 长结果截断
 * - 空结果提示
 * - 错误格式化（含退出码）
 * - JSON 美化
 * - 摘要行生成
 * - 时长和字节格式化
 */

export interface FormatOptions {
  /** 最大输出长度 */
  maxLength?: number;
  /** 是否美化 JSON */
  prettyJson?: boolean;
}

export class ToolResultFormatter {
  /** 格式化工具结果 */
  static format(toolName: string, output: string, options: FormatOptions = {}): string {
    if (!output) return '(no output)';

    let result = output;

    // JSON 美化
    if (options.prettyJson) {
      try {
        const parsed = JSON.parse(result);
        result = JSON.stringify(parsed, null, 2);
      } catch {
        // 不是 JSON，保持原样
      }
    }

    // 截断
    if (options.maxLength && result.length > options.maxLength) {
      const truncated = result.slice(0, options.maxLength);
      const remaining = result.length - options.maxLength;
      result = `${truncated}\n[output truncated: ${remaining} more characters]`;
    }

    return result;
  }

  /** 格式化错误结果 */
  static formatError(toolName: string, error: string, exitCode?: number): string {
    const parts = [`Error from ${toolName}: ${error}`];
    if (exitCode !== undefined) {
      parts.push(`Exit code: ${exitCode}`);
    }
    return parts.join('\n');
  }

  /** 生成工具调用摘要行 */
  static formatSummary(toolName: string, target: string, durationMs?: number): string {
    const parts = [`${toolName}: ${target}`];
    if (durationMs !== undefined) {
      parts.push(`(${this.formatDuration(durationMs)})`);
    }
    return parts.join(' ');
  }

  /** 格式化时长 */
  static formatDuration(ms: number): string {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1).replace(/\.0$/, '')}s`;
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.round((ms % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  }

  /** 格式化字节数 */
  static formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    if (i === 0) return `${bytes} B`;
    return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`;
  }
}
