type Handler = (data: unknown) => void;

export class CompactionEventEmitter {
  private listeners = new Map<string, Handler[]>();

  on(event: string, handler: Handler): void {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event)!.push(handler);
  }

  off(event: string, handler: Handler): void {
    const list = this.listeners.get(event);
    if (!list) return;
    const idx = list.indexOf(handler);
    if (idx >= 0) list.splice(idx, 1);
  }

  once(event: string, handler: Handler): void {
    const wrapper: Handler = (data) => { handler(data); this.off(event, wrapper); };
    this.on(event, wrapper);
  }

  emit(event: string, data: unknown): void {
    const list = this.listeners.get(event) ?? [];
    for (const h of [...list]) h(data);
  }

  listenerCount(event: string): number {
    return this.listeners.get(event)?.length ?? 0;
  }

  removeAllListeners(event: string): void {
    this.listeners.delete(event);
  }
}
