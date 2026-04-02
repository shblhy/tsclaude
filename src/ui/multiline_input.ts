/**
 * 第2层：UI 层 - Heredoc 多行输入处理
 *
 * 支持 REPL 中使用 <<DELIMITER 风格的多行输入
 * 用户输入 "explain this <<EOF" 后进入多行模式
 * 直到输入 "EOF" 单独一行结束
 *
 * 用途：粘贴代码块、多行文本等
 */

export interface HeredocMatch {
  /** 分隔符（如 EOF, END, DONE） */
  delimiter: string;
  /** 分隔符之前的文本 */
  prefix: string;
}

/**
 * 检测输入行是否包含 heredoc 标记
 * 格式: <<DELIMITER（必须在行尾，DELIMITER 是大写字母+数字+下划线）
 */
export function detectHeredoc(line: string): HeredocMatch | null {
  if (!line) return null;
  const match = line.match(/<<([A-Z][A-Z0-9_]*)$/);
  if (!match) return null;
  return {
    delimiter: match[1],
    prefix: line.slice(0, line.length - match[0].length),
  };
}

/**
 * 多行输入收集器
 * 收集用户逐行输入，直到遇到分隔符行
 */
export class MultilineCollector {
  private lines: string[] = [];
  private done = false;

  constructor(
    private delimiter: string,
    private prefix: string,
  ) {}

  /** 添加一行输入，如果是分隔符则标记完成 */
  addLine(line: string): void {
    if (this.done) return;
    if (line === this.delimiter) {
      this.done = true;
      return;
    }
    this.lines.push(line);
  }

  /** 是否已收到分隔符 */
  isComplete(): boolean {
    return this.done;
  }

  /** 获取完整结果：prefix + 收集的行 */
  getResult(): string {
    const body = this.lines.join('\n');
    if (!this.prefix && !body) return '';
    if (!this.prefix) return body;
    if (!body) return this.prefix.trimEnd();
    return this.prefix + body;
  }

  /** 已收集的行数（不含分隔符） */
  lineCount(): number {
    return this.lines.length;
  }
}
