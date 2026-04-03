export type Message = {
  id: string
  type: string
  payload: unknown
  timestamp?: number
}

export type MessageHandler = (message: Message) => Promise<void>

export class MessageQueue {
  private queue: Message[] = []
  private handlers: Set<MessageHandler> = new Set()
  private processing = false

  enqueue(message: Message): void {
    this.queue.push(message)
    if (this.handlers.size > 0) {
      this.process()
    }
  }

  subscribe(handler: MessageHandler): () => void {
    this.handlers.add(handler)
    return () => this.handlers.delete(handler)
  }

  size(): number {
    return this.queue.length
  }

  private async process(): Promise<void> {
    if (this.processing || this.queue.length === 0) return

    this.processing = true
    while (this.queue.length > 0) {
      const message = this.queue.shift()!
      await Promise.all(
        Array.from(this.handlers).map((handler) => handler(message))
      )
    }
    this.processing = false
  }
}
