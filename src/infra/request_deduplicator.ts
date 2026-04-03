export class RequestDeduplicator {
  private pending = new Map<string, Promise<any>>()

  async execute<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const existing = this.pending.get(key)
    if (existing) {
      return existing
    }

    const promise = fn()
      .then(result => {
        this.pending.delete(key)
        return result
      })
      .catch(error => {
        this.pending.delete(key)
        throw error
      })

    this.pending.set(key, promise)
    return promise
  }

  clear(): void {
    this.pending.clear()
  }

  has(key: string): boolean {
    return this.pending.has(key)
  }
}
