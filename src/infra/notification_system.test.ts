import {
  NotificationSystem,
  type Notification,
  type NotificationHandler,
} from './notification_system.js'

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
  await test('should send and receive notifications', async () => {
    const system = new NotificationSystem()
    let received: Notification | null = null

    system.subscribe((notification) => {
      received = notification
    })

    await system.send({
      id: 'notif1',
      type: 'info',
      message: 'Test notification',
    })

    assert(received !== null, 'Expected notification')
    assert(received?.message === 'Test notification', 'Expected message')
  })

  await test('should support multiple subscribers', async () => {
    const system = new NotificationSystem()
    const received: Notification[] = []

    system.subscribe((n) => received.push(n))
    system.subscribe((n) => received.push(n))

    await system.send({
      id: 'notif1',
      type: 'info',
      message: 'Test',
    })

    assert(received.length === 2, 'Expected 2 notifications')
  })

  await test('should filter by type', async () => {
    const system = new NotificationSystem()
    const errors: Notification[] = []

    system.subscribe((n) => {
      if (n.type === 'error') {
        errors.push(n)
      }
    })

    await system.send({ id: '1', type: 'info', message: 'Info' })
    await system.send({ id: '2', type: 'error', message: 'Error' })

    assert(errors.length === 1, 'Expected 1 error')
    assert(errors[0].type === 'error', 'Expected error type')
  })

  await test('should unsubscribe handler', async () => {
    const system = new NotificationSystem()
    let count = 0

    const unsubscribe = system.subscribe(() => count++)

    await system.send({ id: '1', type: 'info', message: 'Test' })
    assert(count === 1, 'Expected count 1')

    unsubscribe()
    await system.send({ id: '2', type: 'info', message: 'Test' })
    assert(count === 1, 'Expected count still 1')
  })

  await test('should include timestamp', async () => {
    const system = new NotificationSystem()
    let received: Notification | null = null

    system.subscribe((n) => {
      received = n
    })

    await system.send({
      id: 'notif1',
      type: 'info',
      message: 'Test',
    })

    assert(received?.timestamp !== undefined, 'Expected timestamp')
    assert(typeof received?.timestamp === 'number', 'Expected number')
  })

  console.log('✅ All tests passed')
})()
