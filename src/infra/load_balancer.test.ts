import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { LoadBalancer } from './load_balancer.js'

describe('LoadBalancer', () => {
  it('should distribute requests using round-robin', () => {
    const lb = new LoadBalancer(['server1', 'server2', 'server3'], 'round-robin')

    assert.equal(lb.next(), 'server1')
    assert.equal(lb.next(), 'server2')
    assert.equal(lb.next(), 'server3')
    assert.equal(lb.next(), 'server1')
  })

  it('should select random server', () => {
    const lb = new LoadBalancer(['server1', 'server2', 'server3'], 'random')

    const selected = lb.next()
    assert.ok(['server1', 'server2', 'server3'].includes(selected))
  })

  it('should select least connections', () => {
    const lb = new LoadBalancer(['server1', 'server2', 'server3'], 'least-connections')

    lb.incrementConnections('server1')
    lb.incrementConnections('server1')
    lb.incrementConnections('server2')

    assert.equal(lb.next(), 'server3')
  })

  it('should handle connection tracking', () => {
    const lb = new LoadBalancer(['server1', 'server2'], 'least-connections')

    lb.incrementConnections('server1')
    assert.equal(lb.getConnections('server1'), 1)

    lb.decrementConnections('server1')
    assert.equal(lb.getConnections('server1'), 0)
  })

  it('should add and remove servers', () => {
    const lb = new LoadBalancer(['server1'], 'round-robin')

    lb.addServer('server2')
    assert.equal(lb.next(), 'server1')
    assert.equal(lb.next(), 'server2')

    lb.removeServer('server1')
    assert.equal(lb.next(), 'server2')
  })
})
