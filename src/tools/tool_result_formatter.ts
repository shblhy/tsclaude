/**
 * 第2层：工具层 - 工具结果格式化器
 *
 * 核心职责：
 * - 格式化工具执行结果
 * - 处理成功和错误情况
 * - 截断过长输出
 */

export interface ToolResult {
  toolId: string;
  success: boolean;
  output?: string;
  error?: string;
  metadata?: Record<string, any>;
}

export interface FormatterOptions {
  maxLength?: number;
}

export class ToolResultFormatter {
  private maxLength: number;

  constructor(options: FormatterOptions = {}) {
    this.maxLength = options.maxLength ?? 10000;
  }

  format(result: ToolResult): string {
    if (result.success) {
      return this.formatSuccess(result);
    } else {
      return this.formatError(result);
    }
  }

  formatBatch(results: ToolResult[]): string {
    return results.map(r => this.format(r)).join('\n\n');
  }

  private formatSuccess(result: ToolResult): string {
    const output = this.truncate(result.output ?? '');
    return `Tool ${result.toolId} succeeded:\n${output}`;
  }

  private formatError(result: ToolResult): string {
    return `Tool ${result.toolId} failed: ${result.error}`;
  }

  private truncate(text: string): string {
    if (text.length <= this.maxLength) {
      return text;
    }
    return text.slice(0, this.maxLength) + '... (truncated)';
  }
}
