/**
 * AgentOutputCollector - Agent 输出收集器
 *
 * 收集 Agent 子进程产生的流式文本输出，支持追加、行级操作和截断，
 * 对应 Claude Code agent_output_parser 上游的原始输出缓冲逻辑。
 */

export class AgentOutputCollector {
  private buffer: string = '';

  /** 追加文本片段 */
  append(chunk: string): void {
    this.buffer += chunk;
  }

  /** 追加一行（自动加换行符） */
  appendLine(line: string): void {
    this.buffer += line + '\n';
  }

  /** 获取全部输出 */
  getAll(): string {
    return this.buffer;
  }

  /** 获取输出按行拆分的数组（去除末尾空行） */
  getLines(): string[] {
    return this.buffer.split('\n').filter((_, i, arr) => {
      // 保留所有行，但去掉末尾空字符串
      return i < arr.length - 1 || arr[arr.length - 1] !== '';
    });
  }

  /** 字符总数 */
  charCount(): number {
    return this.buffer.length;
  }

  /** 行数（非空行） */
  lineCount(): number {
    return this.buffer.split('\n').length;
  }

  /** 清空缓冲区 */
  clear(): void {
    this.buffer = '';
  }

  /** 返回最后 N 个字符（用于输出截断） */
  truncate(maxChars: number): string {
    if (this.buffer.length <= maxChars) return this.buffer;
    return this.buffer.slice(-maxChars);
  }
}
