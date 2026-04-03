/**
 * 第1层：UI层 - 流式输出显示
 *
 * 核心职责：
 * - 管理流式文本输出
 * - 追加文本块
 * - 事件通知
 */

type UpdateCallback = () => void;
type CompleteCallback = () => void;

export class StreamingDisplay {
  private text = '';
  private streaming = false;
  private updateCallbacks: UpdateCallback[] = [];
  private completeCallbacks: CompleteCallback[] = [];

  append(chunk: string): void {
    this.text += chunk;
    this.notifyUpdate();
  }

  clear(): void {
    this.text = '';
  }

  getText(): string {
    return this.text;
  }

  getLength(): number {
    return this.text.length;
  }

  start(): void {
    this.streaming = true;
  }

  stop(): void {
    this.streaming = false;
    this.notifyComplete();
  }

  isStreaming(): boolean {
    return this.streaming;
  }

  onUpdate(callback: UpdateCallback): void {
    this.updateCallbacks.push(callback);
  }

  onComplete(callback: CompleteCallback): void {
    this.completeCallbacks.push(callback);
  }

  private notifyUpdate(): void {
    for (const callback of this.updateCallbacks) {
      callback();
    }
  }

  private notifyComplete(): void {
    for (const callback of this.completeCallbacks) {
      callback();
    }
  }
}
