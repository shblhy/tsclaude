export interface MuxEvent<T> {
  source: string;
  data: T;
}

export class StreamMuxer<T> {
  private sources = new Map<string, boolean>(); // name -> closed
  private handlers: ((e: MuxEvent<T>) => void)[] = [];
  private completeHandlers: (() => void)[] = [];
  private buffer: MuxEvent<T>[] = [];
  private _eventCount = 0;

  get sourceCount(): number {
    return this.sources.size;
  }

  get eventCount(): number {
    return this._eventCount;
  }

  addSource(name: string): void {
    this.sources.set(name, false);
  }

  push(source: string, data: T): void {
    if (!this.sources.has(source)) {
      throw new Error(`Unknown source: ${source}`);
    }
    if (this.sources.get(source)) {
      throw new Error(`Source ${source} is closed`);
    }
    const event: MuxEvent<T> = { source, data };
    this.buffer.push(event);
    this._eventCount++;
    for (const h of this.handlers) h(event);
  }

  closeSource(name: string): void {
    this.sources.set(name, true);
    if (this.isComplete()) {
      for (const h of this.completeHandlers) h();
    }
  }

  isSourceClosed(name: string): boolean {
    return this.sources.get(name) ?? false;
  }

  isComplete(): boolean {
    if (this.sources.size === 0) return false;
    for (const closed of this.sources.values()) {
      if (!closed) return false;
    }
    return true;
  }

  onEvent(handler: (e: MuxEvent<T>) => void): void {
    this.handlers.push(handler);
  }

  onComplete(handler: () => void): void {
    this.completeHandlers.push(handler);
    if (this.isComplete()) handler();
  }

  drain(): MuxEvent<T>[] {
    return [...this.buffer];
  }
}
