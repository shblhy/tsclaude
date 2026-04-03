/**
 * StreamingTextChunker
 *
 * 对应 Claude Code 流式响应处理
 * 将 SSE delta 文本片段按边界分块（句子/行/字符），
 * 用于平滑的终端渲染，避免逐字符刷新开销。
 */

export enum ChunkBoundary {
  SENTENCE = 'sentence',
  LINE = 'line',
  CHARACTER = 'character',
}

export interface ChunkerOptions {
  boundary?: ChunkBoundary;
  maxChunkSize?: number;
}

export class StreamingTextChunker {
  private buffer = '';
  private _totalPushed = 0;
  private readonly boundary: ChunkBoundary;
  private readonly maxChunkSize: number;

  constructor(options: ChunkerOptions = {}) {
    this.boundary = options.boundary ?? ChunkBoundary.SENTENCE;
    this.maxChunkSize = options.maxChunkSize ?? 1024;
  }

  push(text: string): void {
    this.buffer += text;
    this._totalPushed += text.length;
  }

  flush(): string {
    const out = this.buffer;
    this.buffer = '';
    return out;
  }

  get bufferLength(): number {
    return this.buffer.length;
  }

  get totalPushed(): number {
    return this._totalPushed;
  }

  get isEmpty(): boolean {
    return this.buffer.length === 0;
  }

  reset(): void {
    this.buffer = '';
    this._totalPushed = 0;
  }

  /**
   * 按配置边界从缓冲区提取完整块，剩余不完整部分留在缓冲区。
   */
  drainChunks(): string[] {
    switch (this.boundary) {
      case ChunkBoundary.LINE:
        return this.drainByLine();
      case ChunkBoundary.CHARACTER:
        return this.drainByCharacter();
      default:
        return this.drainBySentence();
    }
  }

  private drainByLine(): string[] {
    const chunks: string[] = [];
    let idx: number;
    while ((idx = this.buffer.indexOf('\n')) !== -1) {
      chunks.push(this.buffer.slice(0, idx));
      this.buffer = this.buffer.slice(idx + 1);
    }
    return chunks;
  }

  private drainByCharacter(): string[] {
    const chunks: string[] = [];
    while (this.buffer.length >= this.maxChunkSize) {
      chunks.push(this.buffer.slice(0, this.maxChunkSize));
      this.buffer = this.buffer.slice(this.maxChunkSize);
    }
    return chunks;
  }

  private drainBySentence(): string[] {
    const chunks: string[] = [];
    // 匹配以 ". " / "! " / "? " 结尾的句子边界
    const sentenceEnd = /[.!?][\s]/g;
    let lastIdx = 0;
    let match: RegExpExecArray | null;
    while ((match = sentenceEnd.exec(this.buffer)) !== null) {
      const endPos = match.index + match[0].length - 1; // 包含标点，不含空格
      chunks.push(this.buffer.slice(lastIdx, endPos + 1).trim());
      lastIdx = match.index + match[0].length;
    }
    this.buffer = this.buffer.slice(lastIdx);
    return chunks;
  }
}
