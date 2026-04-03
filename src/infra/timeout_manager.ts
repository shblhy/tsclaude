export class TimeoutManager {
  async execute<T>(
    fn: () => Promise<T>,
    timeoutMs: number,
    message?: string
  ): Promise<T> {
    return Promise.race([
      fn(),
      new Promise<T>((_, reject) => {
        setTimeout(() => {
          reject(new Error(message ?? `Operation timed out after ${timeoutMs}ms`))
        }, timeoutMs)
      })
    ])
  }

  async executeWithAbort<T>(
    fn: (signal: AbortSignal) => Promise<T>,
    timeoutMs: number,
    message?: string
  ): Promise<T> {
    const controller = new AbortController()
    const timeout = setTimeout(() => {
      controller.abort()
    }, timeoutMs)

    try {
      const result = await fn(controller.signal)
      clearTimeout(timeout)
      return result
    } catch (error) {
      clearTimeout(timeout)
      if (controller.signal.aborted) {
        throw new Error(message ?? `Operation timed out after ${timeoutMs}ms`)
      }
      throw error
    }
  }
}
