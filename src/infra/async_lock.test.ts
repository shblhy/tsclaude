import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { AsyncLock } from './async_lock.js'

describe('AsyncLock', () => {
  it('should execute tasks sequentially', async () => {
    const lock = new AsyncLock()
    const results: number[] = []

    await Promise.all([
      lock.acquire(async () => {
        results.push(1)
        await new Promise(resolve => setTimeout(resolve, 10))
        results.push(2)
      }),
      lock.acquire(async () => {
        results.push(3)
        await new Promise(resolve => setTimeout(resolve, 10))
        results.push(4)
      }),
    ])

    assert.deepEqual(results, [1, 2, 3, 4])
  })

  it('should return result from locked function', async () => {
    const lock = new AsyncLock()

    const result = await lock.acquire(async () => {
      return 'success'
    })

    assert.equal(result, 'success')
  })

  it('should handle errors correctly', async () => {
    const lock = new AsyncLock()

    await assert.rejects(
      () => lock.acquire(async () => {
        throw new Error('test error')
      }),
      { message: 'test error' }
    )
  })

  it('should allow next task after error', async () => {
    const lock = new AsyncLock()
    const results: string[] = []

    await lock.acquire(async () => {
      results.push('first')
    }).catch(() => {})

    await assert.rejects(() => lock.acquire(async () => {
      throw new Error('error')
    }))

    await lock.acquire(async () => {
      results.push('third')
    })

    assert.deepEqual(results, ['first', 'third'])
  })
})
