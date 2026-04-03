import {
  MessageQueue,
  type Message,
  type MessageHandler,
} from './message_queue.js'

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
  await test('should enqueue and process messages', async () => {
    const queue = new MessageQueue()
    const results: string[] = []

    const handler: MessageHandler = async (msg) => {
      results.push(msg.payload as string)
    }

    queue.subscribe(handler)
    queue.enqueue({ id: '1', type: 'test', payload: 'hello' })
    queue.enqueue({ id: '2', type: 'test', payload: 'world' })

    await sleep(50)
    assert(results.length === 2, 'Expected 2 messages')
    assert(results[0] === 'hello', 'Expected hello')
    assert(results[1] === 'world', 'Expected world')
  })

  await test('should support multiple subscribers', async () => {
    const queue = new MessageQueue()
    const results1: string[] = []
    const results2: string[] = []

    queue.subscribe(async (msg) => results1.push(msg.id))
    queue.subscribe(async (msg) => results2.push(msg.id))

    queue.enqueue({ id: 'msg1', type: 'test', payload: null })

    await sleep(50)
    assert(results1.length === 1, 'Expected 1 message in results1')
    assert(results2.length === 1, 'Expected 1 message in results2')
  })

  await test('should unsubscribe handler', async () => {
    const queue = new MessageQueue()
    const results: string[] = []

    const unsubscribe = queue.subscribe(async (msg) => {
      results.push(msg.id)
    })

    queue.enqueue({ id: '1', type: 'test', payload: null })
    await sleep(50)

    unsubscribe()
    queue.enqueue({ id: '2', type: 'test', payload: null })
    await sleep(50)

    assert(results.length === 1, 'Expected only 1 message')
  })

  await test('should get queue size', async () => {
    const queue = new MessageQueue()
    assert(queue.size() === 0, 'Expected size 0')

    // Don't subscribe, so messages stay in queue
    const q2 = new MessageQueue()
    q2.enqueue({ id: '1', type: 'test', payload: null })
    q2.enqueue({ id: '2', type: 'test', payload: null })

    assert(q2.size() === 2, 'Expected size 2')
  })

  console.log('✅ All tests passed')
})()
