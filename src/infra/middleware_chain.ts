export type Context = Record<string, unknown>

export type Next = () => Promise<void>

export type Middleware = (ctx: Context, next: Next) => Promise<void>

export class MiddlewareChain {
  private middlewares: Middleware[] = []

  use(middleware: Middleware): void {
    this.middlewares.push(middleware)
  }

  remove(middleware: Middleware): void {
    const index = this.middlewares.indexOf(middleware)
    if (index !== -1) {
      this.middlewares.splice(index, 1)
    }
  }

  async execute(ctx: Context): Promise<void> {
    let index = 0

    const next = async (): Promise<void> => {
      if (index >= this.middlewares.length) {
        return
      }

      const middleware = this.middlewares[index++]
      await middleware(ctx, next)
    }

    await next()
  }

  clear(): void {
    this.middlewares = []
  }
}
