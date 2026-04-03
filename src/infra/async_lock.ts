export class AsyncLock {
  private locked = false
  private queue: Array<() => void> = []

  async acquire<T>(fn: () => Promise<T>): Promise<T> {
    while (this.locked) {
      await new Promise<void>(resolve => this.queue.push(resolve))
    }

    this.locked = true

    try {
      return await fn()
    } finally {
      this.locked = false
      const next = this.queue.shift()
      if (next) {
        next()
      }
    }
  }
}
