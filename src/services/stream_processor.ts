import { EventEmitter } from 'node:events';

export interface StreamChunk {
  type: string;
  text?: string;
  name?: string;
  input?: any;
  error?: string;
}

export class StreamProcessor extends EventEmitter {
  private fullText = '';
  private processing = false;

  async process(chunk: StreamChunk): Promise<void> {
    this.processing = true;

    try {
      if (chunk.type === 'text' && chunk.text) {
        this.fullText += chunk.text;
        this.emit('text', chunk.text);
      } else if (chunk.type === 'tool_use') {
        this.emit('tool_use', {
          name: chunk.name,
          input: chunk.input,
        });
      } else if (chunk.type === 'error') {
        this.emit('error', new Error(chunk.error));
      }
    } finally {
      this.processing = false;
    }
  }

  async complete(): Promise<void> {
    this.emit('complete', this.fullText);
  }

  getFullText(): string {
    return this.fullText;
  }

  isProcessing(): boolean {
    return this.processing;
  }

  reset(): void {
    this.fullText = '';
    this.processing = false;
    this.removeAllListeners();
  }
}
