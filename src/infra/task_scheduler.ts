export type Task = {
  id: string
  execute: () => Promise<void>
  onError?: (error: Error) => Promise<void>
}

export type ScheduleOptions = {
  delay?: number
  interval?: number
}

type ScheduledTask = {
  task: Task
  timer: NodeJS.Timeout
  options: ScheduleOptions
}

export class TaskScheduler {
  private tasks = new Map<string, ScheduledTask>()

  schedule(task: Task, options: ScheduleOptions): void {
    if (this.tasks.has(task.id)) {
      this.cancel(task.id)
    }

    const executeTask = async () => {
      try {
        await task.execute()
      } catch (error) {
        if (task.onError) {
          await task.onError(error as Error)
        }
      }
    }

    let timer: NodeJS.Timeout

    if (options.interval) {
      timer = setInterval(executeTask, options.interval)
    } else {
      timer = setTimeout(async () => {
        await executeTask()
        this.tasks.delete(task.id)
      }, options.delay || 0)
    }

    this.tasks.set(task.id, { task, timer, options })
  }

  cancel(taskId: string): boolean {
    const scheduled = this.tasks.get(taskId)
    if (!scheduled) {
      return false
    }

    clearTimeout(scheduled.timer)
    clearInterval(scheduled.timer)
    this.tasks.delete(taskId)
    return true
  }

  list(): Task[] {
    return Array.from(this.tasks.values()).map((s) => s.task)
  }

  stop(): void {
    for (const scheduled of this.tasks.values()) {
      clearTimeout(scheduled.timer)
      clearInterval(scheduled.timer)
    }
    this.tasks.clear()
  }
}
