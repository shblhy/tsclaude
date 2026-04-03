/**
 * 第1层：UI层 - 错误信息展示
 *
 * 核心职责：
 * - 格式化错误信息
 * - 显示错误详情
 * - 支持多种错误类型
 */

export interface ErrorDisplayOptions {
  showStack?: boolean;
  prefix?: string;
}

export class ErrorDisplay {
  private options: ErrorDisplayOptions;

  constructor(options: ErrorDisplayOptions = {}) {
    this.options = {
      showStack: false,
      prefix: 'Error:',
      ...options,
    };
  }

  format(error: Error): string {
    let output = `${this.options.prefix} ${error.message}`;

    const anyError = error as any;

    if (anyError.code) {
      output = `${this.options.prefix} [${anyError.code}] ${error.message}`;
    }

    if (anyError.status) {
      output += ` (Status: ${anyError.status})`;
    }

    if (this.options.showStack && error.stack) {
      output += `\n${error.stack}`;
    }

    return output;
  }

  formatMultiple(errors: Error[]): string {
    return errors.map(e => this.format(e)).join('\n');
  }
}
