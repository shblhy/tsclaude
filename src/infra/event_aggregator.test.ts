import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { EventAggregator } from './event_aggregator.js'

describe('EventAggregator', () => {
  it('should subscribe and publish events', () => {
    const aggregator = new EventAggregator()
    const received: string[] = []

    aggregator.subscribe('test', (data: string) => {
      received.push(data)
    })

    aggregator.publish('test', 'message1')
    aggregator.publish('test', 'message2')

    assert.equal(received.length, 2)
    assert.equal(received[0], 'message1')
    assert.equal(received[1], 'message2')
  })

  it('should support multiple subscribers', () => {
    const aggregator = new EventAggregator()
    const received1: string[] = []
    const received2: string[] = []

    aggregator.subscribe('test', (data: string) => received1.push(data))
    aggregator.subscribe('test', (data: string) => received2.push(data))

    aggregator.publish('test', 'message')

    assert.equal(received1.length, 1)
    assert.equal(received2.length, 1)
  })

  it('should unsubscribe correctly', () => {
    const aggregator = new EventAggregator()
    const received: string[] = []

    const unsubscribe = aggregator.subscribe('test', (data: string) => {
      received.push(data)
    })

    aggregator.publish('test', 'message1')
    unsubscribe()
    aggregator.publish('test', 'message2')

    assert.equal(received.length, 1)
    assert.equal(received[0], 'message1')
  })

  it('should handle wildcard subscriptions', () => {
    const aggregator = new EventAggregator()
    const received: Array<{ event: string; data: any }> = []

    aggregator.subscribe('*', (data: any, event: string) => {
      received.push({ event, data })
    })

    aggregator.publish('event1', 'data1')
    aggregator.publish('event2', 'data2')

    assert.equal(received.length, 2)
    assert.equal(received[0].event, 'event1')
    assert.equal(received[1].event, 'event2')
  })
})
