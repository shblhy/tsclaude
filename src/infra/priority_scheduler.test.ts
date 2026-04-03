import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { PriorityScheduler } from './priority_scheduler.js'

describe('PriorityScheduler', () => {
  it('should execute tasks by priority', async () => {
    const scheduler = new PriorityScheduler()
    const results: string[] = []

    scheduler.schedule(() => results.push('low'), 1)
    scheduler.schedule(() => results.push('high'), 10)
    scheduler.schedule(() => results.push('medium'), 5)

    await scheduler.run()

    assert.deepEqual(results, ['high', 'medium', 'low'])
  })

  it('should handle async tasks', async () => {
    const scheduler = new PriorityScheduler()
    const results: number[] = []

    scheduler.schedule(async () => {
      await new Promise(resolve => setTimeout(resolve, 10))
      results.push(1)
    }, 10)

    scheduler.schedule(async () => {
      results.push(2)
    }, 5)

    await scheduler.run()

    assert.deepEqual(results, [1, 2])
  })

  it('should handle task errors', async () => {
    const scheduler = new PriorityScheduler()
    const results: string[] = []

    scheduler.schedule(() => results.push('first'), 10)
    scheduler.schedule(() => { throw new Error('test') }, 5)
    scheduler.schedule(() => results.push('last'), 1)

    await scheduler.run()

    assert.deepEqual(results, ['first', 'last'])
  })

  it('should clear all tasks', () => {
    const scheduler = new PriorityScheduler()

    scheduler.schedule(() => {}, 10)
    scheduler.schedule(() => {}, 5)

    assert.equal(scheduler.size(), 2)

    scheduler.clear()

    assert.equal(scheduler.size(), 0)
  })
})
