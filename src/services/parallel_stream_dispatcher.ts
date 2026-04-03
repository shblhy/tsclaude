type Handler<T> = (chunk: T) => void;

export class ParallelStreamDispatcher<T = string> {
  private channels = new Map<string, boolean>(); // name -> closed
  private handlers = new Map<string, Set<Handler<T>>>();
  private allClosedHandlers: (() => void)[] = [];
  private _totalChunks = 0;

  get channelCount(): number {
    return this.channels.size;
  }

  get totalChunks(): number {
    return this._totalChunks;
  }

  register(name: string): void {
    this.channels.set(name, false);
    this.handlers.set(name, new Set());
  }

  subscribe(name: string, handler: Handler<T>): () => void {
    const set = this.handlers.get(name);
    if (!set) throw new Error(`Channel ${name} not registered`);
    set.add(handler);
    return () => set.delete(handler);
  }

  dispatch(name: string, chunk: T): void {
    if (!this.channels.has(name)) {
      throw new Error(`Channel ${name} not registered`);
    }
    if (this.channels.get(name)) {
      throw new Error(`Channel ${name} is closed`);
    }
    this._totalChunks++;
    const handlers = this.handlers.get(name);
    if (handlers) {
      for (const h of handlers) h(chunk);
    }
  }

  close(name: string): void {
    this.channels.set(name, true);
    if (this.allClosed()) {
      for (const h of this.allClosedHandlers) h();
    }
  }

  isClosed(name: string): boolean {
    return this.channels.get(name) ?? false;
  }

  allClosed(): boolean {
    if (this.channels.size === 0) return false;
    for (const closed of this.channels.values()) {
      if (!closed) return false;
    }
    return true;
  }

  onAllClosed(handler: () => void): void {
    this.allClosedHandlers.push(handler);
    if (this.allClosed()) handler();
  }
}
