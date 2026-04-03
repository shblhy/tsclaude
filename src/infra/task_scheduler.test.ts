import {
  TaskScheduler,
  type Task,
  type ScheduleOptions,
} from './task_scheduler.js'

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn()
    console.log(`✓ ${name}`)
  } catch (e: any) {
    console.error(`✗ ${name}`)
    console.error(`  ${e.message}`)
    process.exit(1)
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message)
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

;(async () => {
  await test('should schedule and execute task', async () => {
    const scheduler = new TaskScheduler()
    let executed = false

    const task: Task = {
      id: 'task1',
      execute: async () => {
        executed = true
      },
    }

    scheduler.schedule(task, { delay: 50 })
    await sleep(100)

    assert(executed, 'Expected task to execute')
    scheduler.stop()
  })

  await test('should schedule recurring task', async () => {
    const scheduler = new TaskScheduler()
    let count = 0

    const task: Task = {
      id: 'recurring',
      execute: async () => {
        count++
      },
    }

    scheduler.schedule(task, { interval: 50 })
    await sleep(150)

    assert(count >= 2, 'Expected at least 2 executions')
    scheduler.stop()
  })

  await test('should cancel task', async () => {
    const scheduler = new TaskScheduler()
    let executed = false

    const task: Task = {
      id: 'cancel-me',
      execute: async () => {
        executed = true
      },
    }

    scheduler.schedule(task, { delay: 100 })
    scheduler.cancel('cancel-me')
    await sleep(150)

    assert(!executed, 'Expected task not to execute')
    scheduler.stop()
  })

  await test('should list scheduled tasks', async () => {
    const scheduler = new TaskScheduler()

    scheduler.schedule({ id: 'task1', execute: async () => {} }, { delay: 1000 })
    scheduler.schedule({ id: 'task2', execute: async () => {} }, { delay: 1000 })

    const tasks = scheduler.list()
    assert(tasks.length === 2, 'Expected 2 tasks')

    scheduler.stop()
  })

  await test('should handle task errors', async () => {
    const scheduler = new TaskScheduler()
    let errorHandled = false

    const task: Task = {
      id: 'error-task',
      execute: async () => {
        throw new Error('Task error')
      },
      onError: async (error) => {
        errorHandled = true
      },
    }

    scheduler.schedule(task, { delay: 50 })
    await sleep(100)

    assert(errorHandled, 'Expected error to be handled')
    scheduler.stop()
  })

  console.log('✅ All tests passed')
})()
