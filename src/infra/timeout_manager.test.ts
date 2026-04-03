import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { TimeoutManager } from './timeout_manager.js'

describe('TimeoutManager', () => {
  it('should execute function within timeout', async () => {
    const manager = new TimeoutManager()
    const result = await manager.execute(
      async () => {
        await new Promise(resolve => setTimeout(resolve, 10))
        return 'success'
      },
      100
    )

    assert.equal(result, 'success')
  })

  it('should throw on timeout', async () => {
    const manager = new TimeoutManager()

    await assert.rejects(
      () => manager.execute(
        async () => {
          await new Promise(resolve => setTimeout(resolve, 100))
          return 'success'
        },
        10
      ),
      { message: 'Operation timed out after 10ms' }
    )
  })

  it('should use custom timeout message', async () => {
    const manager = new TimeoutManager()

    await assert.rejects(
      () => manager.execute(
        async () => {
          await new Promise(resolve => setTimeout(resolve, 100))
        },
        10,
        'Custom timeout error'
      ),
      { message: 'Custom timeout error' }
    )
  })

  it('should handle immediate resolution', async () => {
    const manager = new TimeoutManager()
    const result = await manager.execute(
      async () => 'immediate',
      100
    )

    assert.equal(result, 'immediate')
  })
})
