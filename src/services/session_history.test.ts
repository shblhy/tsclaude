import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { SessionHistory } from './session_history.js'

describe('SessionHistory', () => {
  it('should add and retrieve events', () => {
    const history = new SessionHistory()
    history.addEvent({ id: '1', type: 'user', content: 'hello' })
    history.addEvent({ id: '2', type: 'assistant', content: 'hi' })

    const events = history.getEvents()
    assert.equal(events.length, 2)
    assert.equal(events[0].id, '1')
    assert.equal(events[1].id, '2')
  })

  it('should paginate events with cursor', () => {
    const history = new SessionHistory()
    for (let i = 1; i <= 5; i++) {
      history.addEvent({ id: `${i}`, type: 'user', content: `msg${i}` })
    }

    const page1 = history.getPage({ limit: 2 })
    assert.equal(page1.items.length, 2)
    assert.equal(page1.items[0].id, '1')
    assert.equal(page1.hasMore, true)

    const page2 = history.getPage({ limit: 2, after: page1.nextCursor! })
    assert.equal(page2.items.length, 2)
    assert.equal(page2.items[0].id, '3')
  })

  it('should get latest events', () => {
    const history = new SessionHistory()
    for (let i = 1; i <= 10; i++) {
      history.addEvent({ id: `${i}`, type: 'user', content: `msg${i}` })
    }

    const latest = history.getLatest(3)
    assert.equal(latest.length, 3)
    assert.equal(latest[0].id, '8')
    assert.equal(latest[2].id, '10')
  })

  it('should clear history', () => {
    const history = new SessionHistory()
    history.addEvent({ id: '1', type: 'user', content: 'test' })
    history.clear()

    assert.equal(history.getEvents().length, 0)
  })
})
