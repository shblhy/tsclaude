import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { RequestDeduplicator } from './request_deduplicator.js'

describe('RequestDeduplicator', () => {
  it('should deduplicate concurrent identical requests', async () => {
    const dedup = new RequestDeduplicator()
    let callCount = 0

    const fn = async (id: string) => {
      callCount++
      await new Promise(resolve => setTimeout(resolve, 10))
      return `result-${id}`
    }

    const [r1, r2, r3] = await Promise.all([
      dedup.execute('key1', () => fn('a')),
      dedup.execute('key1', () => fn('b')),
      dedup.execute('key1', () => fn('c')),
    ])

    assert.equal(callCount, 1)
    assert.equal(r1, 'result-a')
    assert.equal(r2, 'result-a')
    assert.equal(r3, 'result-a')
  })

  it('should allow different keys to execute separately', async () => {
    const dedup = new RequestDeduplicator()
    let callCount = 0

    const fn = async (id: string) => {
      callCount++
      return `result-${id}`
    }

    const [r1, r2] = await Promise.all([
      dedup.execute('key1', () => fn('a')),
      dedup.execute('key2', () => fn('b')),
    ])

    assert.equal(callCount, 2)
    assert.equal(r1, 'result-a')
    assert.equal(r2, 'result-b')
  })

  it('should handle errors correctly', async () => {
    const dedup = new RequestDeduplicator()

    const fn = async () => {
      throw new Error('test error')
    }

    await assert.rejects(
      () => dedup.execute('key1', fn),
      { message: 'test error' }
    )
  })

  it('should allow retry after error', async () => {
    const dedup = new RequestDeduplicator()
    let attempt = 0

    const fn = async () => {
      attempt++
      if (attempt === 1) throw new Error('first fail')
      return 'success'
    }

    await assert.rejects(() => dedup.execute('key1', fn))
    const result = await dedup.execute('key1', fn)

    assert.equal(result, 'success')
    assert.equal(attempt, 2)
  })
})
