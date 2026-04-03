import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ProcessSignalForwarder } from './process_signal_forwarder';

describe('ProcessSignalForwarder', () => {
  it('should register a handler for SIGINT', () => {
    const forwarder = new ProcessSignalForwarder();
    const received: string[] = [];
    forwarder.register('SIGINT', () => { received.push('SIGINT'); });
    forwarder.simulate('SIGINT');
    assert.deepEqual(received, ['SIGINT']);
    forwarder.deregisterAll();
  });

  it('should forward to multiple handlers', () => {
    const forwarder = new ProcessSignalForwarder();
    const log: number[] = [];
    forwarder.register('SIGTERM', () => { log.push(1); });
    forwarder.register('SIGTERM', () => { log.push(2); });
    forwarder.simulate('SIGTERM');
    assert.deepEqual(log, [1, 2]);
    forwarder.deregisterAll();
  });

  it('should deregister a specific handler', () => {
    const forwarder = new ProcessSignalForwarder();
    const log: string[] = [];
    const id = forwarder.register('SIGHUP', () => { log.push('h'); });
    forwarder.deregister(id);
    forwarder.simulate('SIGHUP');
    assert.deepEqual(log, []);
    forwarder.deregisterAll();
  });

  it('should report registered signal names', () => {
    const forwarder = new ProcessSignalForwarder();
    forwarder.register('SIGINT', () => {});
    forwarder.register('SIGTERM', () => {});
    const signals = forwarder.registeredSignals();
    assert.ok(signals.includes('SIGINT'));
    assert.ok(signals.includes('SIGTERM'));
    forwarder.deregisterAll();
  });

  it('should report handler count per signal', () => {
    const forwarder = new ProcessSignalForwarder();
    forwarder.register('SIGINT', () => {});
    forwarder.register('SIGINT', () => {});
    assert.equal(forwarder.handlerCount('SIGINT'), 2);
    forwarder.deregisterAll();
  });

  it('should deregisterAll removes all handlers', () => {
    const forwarder = new ProcessSignalForwarder();
    forwarder.register('SIGINT', () => {});
    forwarder.register('SIGTERM', () => {});
    forwarder.deregisterAll();
    assert.equal(forwarder.handlerCount('SIGINT'), 0);
    assert.equal(forwarder.handlerCount('SIGTERM'), 0);
  });

  it('should invoke onError callback when handler throws', () => {
    const errors: Error[] = [];
    const forwarder = new ProcessSignalForwarder({ onError: (e) => { errors.push(e); } });
    forwarder.register('SIGINT', () => { throw new Error('boom'); });
    forwarder.simulate('SIGINT');
    assert.equal(errors.length, 1);
    assert.equal(errors[0].message, 'boom');
    forwarder.deregisterAll();
  });
});
