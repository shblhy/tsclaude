import {
  TelemetrySystem,
  type TelemetryEvent,
  type TelemetryCollector,
} from './telemetry_system.js'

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
  await test('should track events', async () => {
    const events: TelemetryEvent[] = []
    const collector: TelemetryCollector = {
      collect: async (event) => events.push(event),
    }

    const telemetry = new TelemetrySystem()
    telemetry.addCollector(collector)

    await telemetry.track('user.login', { userId: '123' })

    assert(events.length === 1, 'Expected 1 event')
    assert(events[0].name === 'user.login', 'Expected user.login')
    assert(events[0].data.userId === '123', 'Expected userId')
  })

  await test('should support multiple collectors', async () => {
    const events1: TelemetryEvent[] = []
    const events2: TelemetryEvent[] = []

    const telemetry = new TelemetrySystem()
    telemetry.addCollector({ collect: async (e) => events1.push(e) })
    telemetry.addCollector({ collect: async (e) => events2.push(e) })

    await telemetry.track('test', {})

    assert(events1.length === 1, 'Expected 1 event in collector 1')
    assert(events2.length === 1, 'Expected 1 event in collector 2')
  })

  await test('should include timestamp', async () => {
    const events: TelemetryEvent[] = []
    const telemetry = new TelemetrySystem()
    telemetry.addCollector({ collect: async (e) => events.push(e) })

    await telemetry.track('test', {})

    assert(typeof events[0].timestamp === 'number', 'Expected timestamp')
    assert(events[0].timestamp > 0, 'Expected valid timestamp')
  })

  await test('should support event filtering', async () => {
    const events: TelemetryEvent[] = []
    const telemetry = new TelemetrySystem({
      filter: (event) => event.name.startsWith('user.'),
    })
    telemetry.addCollector({ collect: async (e) => events.push(e) })

    await telemetry.track('user.login', {})
    await telemetry.track('system.start', {})

    assert(events.length === 1, 'Expected 1 event (filtered)')
    assert(events[0].name === 'user.login', 'Expected user.login')
  })

  await test('should handle collector errors gracefully', async () => {
    const events: TelemetryEvent[] = []
    const telemetry = new TelemetrySystem()

    telemetry.addCollector({
      collect: async () => {
        throw new Error('Collector error')
      },
    })

    telemetry.addCollector({ collect: async (e) => events.push(e) })

    await telemetry.track('test', {})

    assert(events.length === 1, 'Expected 1 event (other collector worked)')
  })

  console.log('✅ All tests passed')
})()
