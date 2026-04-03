export type Notification = {
  id: string
  type: 'info' | 'warning' | 'error' | 'success'
  message: string
  timestamp?: number
  data?: Record<string, unknown>
}

export type NotificationHandler = (notification: Notification) => void

export class NotificationSystem {
  private handlers: Set<NotificationHandler> = new Set()

  subscribe(handler: NotificationHandler): () => void {
    this.handlers.add(handler)
    return () => this.handlers.delete(handler)
  }

  async send(notification: Notification): Promise<void> {
    const fullNotification: Notification = {
      ...notification,
      timestamp: notification.timestamp || Date.now(),
    }

    for (const handler of this.handlers) {
      try {
        handler(fullNotification)
      } catch (error) {
        console.error('Notification handler error:', error)
      }
    }
  }

  clear(): void {
    this.handlers.clear()
  }
}
