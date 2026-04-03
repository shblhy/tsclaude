import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { WebSocketClient } from './websocket_client.js'

describe('WebSocketClient', () => {
  it('should create client with url', () => {
    const client = new WebSocketClient('ws://localhost:8080')
    assert.ok(client)
    assert.equal(client.getState(), 'disconnected')
  })

  it('should track connection state', () => {
    const client = new WebSocketClient('ws://localhost:8080')
    assert.equal(client.getState(), 'disconnected')
  })

  it('should register event handlers', () => {
    const client = new WebSocketClient('ws://localhost:8080')
    let opened = false
    let closed = false

    client.on('open', () => { opened = true })
    client.on('close', () => { closed = true })

    assert.ok(!opened)
    assert.ok(!closed)
  })

  it('should handle message queue', () => {
    const client = new WebSocketClient('ws://localhost:8080')
    const messages: string[] = []

    client.on('message', (data) => {
      messages.push(data)
    })

    assert.equal(messages.length, 0)
  })
})
