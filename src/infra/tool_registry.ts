export type ToolExecutionContext = {
  input: Record<string, unknown>
  metadata?: Record<string, unknown>
}

export type Tool = {
  name: string
  description: string
  execute: (ctx: ToolExecutionContext) => Promise<unknown>
}

export class ToolRegistry {
  private tools = new Map<string, Tool>()

  register(tool: Tool): void {
    if (this.tools.has(tool.name)) {
      throw new Error(`Tool ${tool.name} already registered`)
    }
    this.tools.set(tool.name, tool)
  }

  get(name: string): Tool | undefined {
    return this.tools.get(name)
  }

  list(): Tool[] {
    return Array.from(this.tools.values())
  }

  async execute(name: string, input: Record<string, unknown>): Promise<unknown> {
    const tool = this.tools.get(name)
    if (!tool) {
      throw new Error(`Tool ${name} not found`)
    }
    return tool.execute({ input })
  }
}
