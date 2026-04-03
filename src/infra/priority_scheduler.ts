type Task = {
  fn: () => void | Promise<void>
  priority: number
}

export class PriorityScheduler {
  private tasks: Task[] = []

  schedule(fn: () => void | Promise<void>, priority: number): void {
    this.tasks.push({ fn, priority })
    this.tasks.sort((a, b) => b.priority - a.priority)
  }

  async run(): Promise<void> {
    while (this.tasks.length > 0) {
      const task = this.tasks.shift()
      if (task) {
        try {
          await task.fn()
        } catch (error) {
          // Continue with next task on error
        }
      }
    }
  }

  size(): number {
    return this.tasks.length
  }

  clear(): void {
    this.tasks = []
  }
}
