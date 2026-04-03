export interface StreamEvent {
  type: string;
  index?: number;
  content_block?: { type: string; text?: string; thinking?: string };
  delta?: { type: string; text?: string; thinking?: string };
  [key: string]: unknown;
}

interface BlockState {
  blockType: 'text' | 'thinking' | 'other';
  content: string;
}

export class StreamingTextAccumulator {
  private blocks: Map<number, BlockState> = new Map();
  private nextIndex = 0;
  private _complete = false;
  private _events: StreamEvent[] = [];

  push(event: StreamEvent): void {
    this._events.push(event);

    if (event.type === 'content_block_start') {
      const idx = event.index ?? this.nextIndex++;
      const cb = event.content_block;
      const blockType = cb?.type === 'thinking' ? 'thinking' : cb?.type === 'text' ? 'text' : 'other';
      const initial = cb?.text ?? cb?.thinking ?? '';
      this.blocks.set(idx, { blockType, content: initial });
      return;
    }

    if (event.type === 'content_block_delta') {
      const idx = event.index ?? 0;
      if (!this.blocks.has(idx)) {
        // Infer from delta type
        const blockType = event.delta?.type === 'thinking_delta' ? 'thinking' : 'text';
        this.blocks.set(idx, { blockType, content: '' });
      }
      const block = this.blocks.get(idx)!;
      if (event.delta?.type === 'text_delta') {
        block.content += event.delta.text ?? '';
      } else if (event.delta?.type === 'thinking_delta') {
        block.content += event.delta.thinking ?? '';
      }
      return;
    }

    if (event.type === 'message_stop') {
      this._complete = true;
    }
  }

  text(): string {
    let result = '';
    const sorted = [...this.blocks.entries()].sort(([a], [b]) => a - b);
    for (const [, block] of sorted) {
      if (block.blockType === 'text') result += block.content;
    }
    return result;
  }

  thinkingText(): string {
    let result = '';
    const sorted = [...this.blocks.entries()].sort(([a], [b]) => a - b);
    for (const [, block] of sorted) {
      if (block.blockType === 'thinking') result += block.content;
    }
    return result;
  }

  textForBlock(index: number): string {
    return this.blocks.get(index)?.content ?? '';
  }

  isComplete(): boolean {
    return this._complete;
  }

  charCount(): number {
    return this.text().length;
  }

  events(): StreamEvent[] {
    return [...this._events];
  }

  clear(): void {
    this.blocks.clear();
    this.nextIndex = 0;
    this._complete = false;
    this._events = [];
  }
}
