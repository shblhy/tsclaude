import {
  getRequestContext,
  runWithRequestContext,
  type RequestContext,
} from './request_context.js'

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

;(async () => {
  await test('should return undefined when no context is set', async () => {
    assert(getRequestContext() === undefined, 'Expected undefined')
  })

  await test('should store and retrieve request context', async () => {
    const context: RequestContext = {
      requestId: 'req-123',
      timestamp: Date.now(),
    }

    runWithRequestContext(context, () => {
      const ctx = getRequestContext()
      assert(ctx?.requestId === 'req-123', 'Expected req-123')
      assert(ctx?.timestamp === context.timestamp, 'Expected same timestamp')
    })
  })

  await test('should support nested contexts', async () => {
    const outer: RequestContext = {
      requestId: 'outer-req',
      timestamp: Date.now(),
    }
    const inner: RequestContext = {
      requestId: 'inner-req',
      timestamp: Date.now(),
      parentRequestId: 'outer-req',
    }

    runWithRequestContext(outer, () => {
      assert(getRequestContext()?.requestId === 'outer-req', 'Expected outer-req')

      runWithRequestContext(inner, () => {
        const ctx = getRequestContext()
        assert(ctx?.requestId === 'inner-req', 'Expected inner-req')
        assert(ctx?.parentRequestId === 'outer-req', 'Expected parent')
      })

      assert(getRequestContext()?.requestId === 'outer-req', 'Expected outer-req again')
    })
  })

  await test('should work with async operations', async () => {
    const context: RequestContext = {
      requestId: 'async-req',
      timestamp: Date.now(),
    }

    await runWithRequestContext(context, async () => {
      await Promise.resolve()
      assert(getRequestContext()?.requestId === 'async-req', 'Expected async-req')
    })
  })

  console.log('✅ All tests passed')
})()
