/**
 * ResponseStreamingBuffer - 响应流缓冲器
 *
 * 累积 AI 响应的流式文本块，支持：
 * - 逐块追加文本
 * - 提取完整行
 * - 流完成标记
 * - 缓冲区统计
 */

export class ResponseStreamingBuffer {
  private _text = '';
  private _chunkCount = 0;
  private _isComplete = false;
  private _lastNewlinePos = -1;

  get text(): string {
    return this._text;
  }

  get size(): number {
    return this._text.length;
  }

  get chunkCount(): number {
    return this._chunkCount;
  }

  get isComplete(): boolean {
    return this._isComplete;
  }

  append(chunk: string): void {
    this._text += chunk;
    this._chunkCount++;
    // Track last newline position for extractCompleteLines
    const lastNl = this._text.lastIndexOf('\n');
    if (lastNl > this._lastNewlinePos) {
      this._lastNewlinePos = lastNl;
    }
  }

  complete(): void {
    this._isComplete = true;
  }

  reset(): void {
    this._text = '';
    this._chunkCount = 0;
    this._isComplete = false;
    this._lastNewlinePos = -1;
  }

  tail(n: number): string {
    return this._text.slice(-n + 1);
  }

  endsWithNewline(): boolean {
    return this._text.endsWith('\n');
  }

  extractCompleteLines(): string[] {
    const lastNl = this._text.lastIndexOf('\n');
    if (lastNl < 0) return [];
    const completePart = this._text.slice(0, lastNl);
    return completePart.split('\n').filter(l => l.length > 0 || completePart.includes('\n'));
  }
}
