type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting'

type EventHandler = {
  open: () => void
  close: () => void
  message: (data: string) => void
  error: (error: Error) => void
}

export class WebSocketClient {
  private state: ConnectionState = 'disconnected'
  private handlers: Partial<Record<keyof EventHandler, Array<(...args: any[]) => void>>> = {}

  constructor(private url: string) {}

  getState(): ConnectionState {
    return this.state
  }

  on<K extends keyof EventHandler>(event: K, handler: EventHandler[K]): void {
    if (!this.handlers[event]) {
      this.handlers[event] = []
    }
    this.handlers[event]!.push(handler)
  }

  off<K extends keyof EventHandler>(event: K, handler: EventHandler[K]): void {
    if (!this.handlers[event]) return
    this.handlers[event] = this.handlers[event]!.filter(h => h !== handler)
  }

  protected emit<K extends keyof EventHandler>(event: K, ...args: Parameters<EventHandler[K]>): void {
    const handlers = this.handlers[event]
    if (!handlers) return
    for (const handler of handlers) {
      handler(...args)
    }
  }
}
