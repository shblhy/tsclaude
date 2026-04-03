import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { ExponentialBackoff } from './exponential_backoff.js'

describe('ExponentialBackoff', () => {
  it('should calculate exponential delays', () => {
    const backoff = new ExponentialBackoff({ baseMs: 100, maxMs: 10000 })

    assert.equal(backoff.next(), 100)
    assert.equal(backoff.next(), 200)
    assert.equal(backoff.next(), 400)
    assert.equal(backoff.next(), 800)
  })

  it('should respect max delay', () => {
    const backoff = new ExponentialBackoff({ baseMs: 100, maxMs: 500 })

    backoff.next()
    backoff.next()
    backoff.next()
    const delay = backoff.next()

    assert.ok(delay <= 500)
  })

  it('should add jitter', () => {
    const backoff = new ExponentialBackoff({ baseMs: 100, maxMs: 10000, jitter: true })

    const delay1 = backoff.next()
    backoff.reset()
    const delay2 = backoff.next()

    assert.ok(delay1 >= 50 && delay1 <= 150)
    assert.ok(delay2 >= 50 && delay2 <= 150)
  })

  it('should reset to initial state', () => {
    const backoff = new ExponentialBackoff({ baseMs: 100, maxMs: 10000 })

    backoff.next()
    backoff.next()
    backoff.reset()

    assert.equal(backoff.next(), 100)
  })
})
