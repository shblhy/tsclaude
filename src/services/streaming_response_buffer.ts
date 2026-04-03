/**
 * StreamingResponseBuffer - 流式响应缓冲器
 *
 * 对应 Claude Code 中处理流式 API 响应的缓冲功能。
 * 将逐块到达的响应文本收集到内存缓冲区，并提供状态查询接口。
 */
export class StreamingResponseBuffer {
  private chunks: string[] = [];
  private content = '';
  private completed = false;

  /** 追加一个响应块（空字符串被忽略） */
  append(chunk: string): void {
    if (!chunk) return;
    this.chunks.push(chunk);
    this.content += chunk;
  }

  /** 返回当前缓冲区中的完整文本 */
  getContent(): string {
    return this.content;
  }

  /** 返回所有非空块的列表 */
  getChunks(): string[] {
    return [...this.chunks];
  }

  /** 返回已追加的非空块数量 */
  getChunkCount(): number {
    return this.chunks.length;
  }

  /** 返回缓冲区总字节数（UTF-16 code unit 数，即 string.length） */
  getByteLength(): number {
    return this.content.length;
  }

  /** 标记流已完成 */
  markComplete(): void {
    this.completed = true;
  }

  /** 返回是否已标记完成 */
  isComplete(): boolean {
    return this.completed;
  }

  /** 清空缓冲区并重置状态 */
  clear(): void {
    this.chunks = [];
    this.content = '';
    this.completed = false;
  }
}
