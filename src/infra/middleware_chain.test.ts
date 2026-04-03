import {
  MiddlewareChain,
  type Middleware,
  type Context,
  type Next,
} from './middleware_chain.js'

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
  await test('should execute middleware in order', async () => {
    const chain = new MiddlewareChain()
    const order: number[] = []

    chain.use(async (ctx, next) => {
      order.push(1)
      await next()
      order.push(4)
    })

    chain.use(async (ctx, next) => {
      order.push(2)
      await next()
      order.push(3)
    })

    await chain.execute({})
    assert(order.length === 4, 'Expected 4 calls')
    assert(order[0] === 1 && order[1] === 2 && order[2] === 3 && order[3] === 4, 'Expected order')
  })

  await test('should pass context through chain', async () => {
    const chain = new MiddlewareChain()

    chain.use(async (ctx, next) => {
      ctx.value = 10
      await next()
    })

    chain.use(async (ctx, next) => {
      ctx.value = (ctx.value as number) * 2
      await next()
    })

    const ctx: Context = {}
    await chain.execute(ctx)
    assert(ctx.value === 20, 'Expected 20')
  })

  await test('should stop on error', async () => {
    const chain = new MiddlewareChain()
    let reached = false

    chain.use(async (ctx, next) => {
      throw new Error('Test error')
    })

    chain.use(async (ctx, next) => {
      reached = true
      await next()
    })

    try {
      await chain.execute({})
    } catch (e: any) {
      assert(e.message === 'Test error', 'Expected error')
    }

    assert(!reached, 'Expected second middleware not to run')
  })

  await test('should support middleware removal', async () => {
    const chain = new MiddlewareChain()
    let count = 0

    const mw: Middleware = async (ctx, next) => {
      count++
      await next()
    }

    chain.use(mw)
    await chain.execute({})
    assert(count === 1, 'Expected count 1')

    chain.remove(mw)
    await chain.execute({})
    assert(count === 1, 'Expected count still 1')
  })

  await test('should handle empty chain', async () => {
    const chain = new MiddlewareChain()
    await chain.execute({})
    // Should not throw
  })

  console.log('✅ All tests passed')
})()
