import {
  HookSystem,
  type HookHandler,
} from './hook_system.js'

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
  await test('should register and execute hook', async () => {
    const hooks = new HookSystem()
    let called = false

    hooks.register('beforeSave', async () => {
      called = true
    })

    await hooks.execute('beforeSave', {})
    assert(called, 'Expected hook to be called')
  })

  await test('should pass context to hooks', async () => {
    const hooks = new HookSystem()
    let received: string | null = null

    hooks.register('beforeSave', async (ctx) => {
      received = ctx.data as string
    })

    await hooks.execute('beforeSave', { data: 'test' })
    assert(received === 'test', 'Expected test')
  })

  await test('should execute multiple hooks in order', async () => {
    const hooks = new HookSystem()
    const order: number[] = []

    hooks.register('process', async () => order.push(1))
    hooks.register('process', async () => order.push(2))
    hooks.register('process', async () => order.push(3))

    await hooks.execute('process', {})
    assert(order.length === 3, 'Expected 3 hooks')
    assert(order[0] === 1 && order[1] === 2 && order[2] === 3, 'Expected order')
  })

  await test('should support hook removal', async () => {
    const hooks = new HookSystem()
    let count = 0

    const handler: HookHandler = async () => count++
    hooks.register('test', handler)

    await hooks.execute('test', {})
    assert(count === 1, 'Expected count 1')

    hooks.unregister('test', handler)
    await hooks.execute('test', {})
    assert(count === 1, 'Expected count still 1')
  })

  await test('should handle async hooks', async () => {
    const hooks = new HookSystem()
    let result = 0

    hooks.register('async', async () => {
      await new Promise((resolve) => setTimeout(resolve, 10))
      result = 42
    })

    await hooks.execute('async', {})
    assert(result === 42, 'Expected 42')
  })

  console.log('✅ All tests passed')
})()
