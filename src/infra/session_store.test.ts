import {
  SessionStore,
  type Session,
} from './session_store.js'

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
  await test('should create and get session', async () => {
    const store = new SessionStore()
    const session: Session = {
      id: 'session-1',
      createdAt: Date.now(),
      data: { user: 'test' },
    }

    store.set(session.id, session)
    const retrieved = store.get(session.id)

    assert(retrieved?.id === 'session-1', 'Expected session-1')
    assert(retrieved?.data.user === 'test', 'Expected test user')
  })

  await test('should list all sessions', async () => {
    const store = new SessionStore()
    store.set('s1', { id: 's1', createdAt: Date.now(), data: {} })
    store.set('s2', { id: 's2', createdAt: Date.now(), data: {} })

    const sessions = store.list()
    assert(sessions.length === 2, 'Expected 2 sessions')
  })

  await test('should delete session', async () => {
    const store = new SessionStore()
    store.set('s1', { id: 's1', createdAt: Date.now(), data: {} })

    assert(store.has('s1'), 'Expected session to exist')
    store.delete('s1')
    assert(!store.has('s1'), 'Expected session to be deleted')
  })

  await test('should clear all sessions', async () => {
    const store = new SessionStore()
    store.set('s1', { id: 's1', createdAt: Date.now(), data: {} })
    store.set('s2', { id: 's2', createdAt: Date.now(), data: {} })

    store.clear()
    assert(store.list().length === 0, 'Expected no sessions')
  })

  await test('should update session data', async () => {
    const store = new SessionStore()
    const session: Session = {
      id: 's1',
      createdAt: Date.now(),
      data: { count: 0 },
    }

    store.set(session.id, session)

    const updated = store.get(session.id)!
    updated.data.count = 5
    store.set(session.id, updated)

    const retrieved = store.get(session.id)
    assert(retrieved?.data.count === 5, 'Expected count 5')
  })

  console.log('✅ All tests passed')
})()
