export type HookContext = Record<string, unknown>

export type HookHandler = (context: HookContext) => Promise<void>

export class HookSystem {
  private hooks = new Map<string, Set<HookHandler>>()

  register(name: string, handler: HookHandler): void {
    if (!this.hooks.has(name)) {
      this.hooks.set(name, new Set())
    }
    this.hooks.get(name)!.add(handler)
  }

  unregister(name: string, handler: HookHandler): void {
    const handlers = this.hooks.get(name)
    if (handlers) {
      handlers.delete(handler)
    }
  }

  async execute(name: string, context: HookContext): Promise<void> {
    const handlers = this.hooks.get(name)
    if (!handlers || handlers.size === 0) {
      return
    }

    for (const handler of handlers) {
      await handler(context)
    }
  }

  clear(name?: string): void {
    if (name) {
      this.hooks.delete(name)
    } else {
      this.hooks.clear()
    }
  }
}
