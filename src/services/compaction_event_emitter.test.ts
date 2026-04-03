import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompactionEventEmitter } from './compaction_event_emitter.js';

describe('CompactionEventEmitter', () => {
  describe('on/emit', () => {
    it('calls registered listener', () => {
      const e = new CompactionEventEmitter();
      let called = false;
      e.on('compact-start', () => { called = true; });
      e.emit('compact-start', {});
      assert.ok(called);
    });

    it('passes event data to listener', () => {
      const e = new CompactionEventEmitter();
      let received: unknown = null;
      e.on('compact-complete', (data) => { received = data; });
      e.emit('compact-complete', { ratio: 0.5 });
      assert.deepEqual(received, { ratio: 0.5 });
    });

    it('calls multiple listeners for same event', () => {
      const e = new CompactionEventEmitter();
      let count = 0;
      e.on('compact-start', () => count++);
      e.on('compact-start', () => count++);
      e.emit('compact-start', {});
      assert.equal(count, 2);
    });
  });

  describe('off', () => {
    it('removes listener', () => {
      const e = new CompactionEventEmitter();
      let count = 0;
      const handler = () => count++;
      e.on('compact-start', handler);
      e.off('compact-start', handler);
      e.emit('compact-start', {});
      assert.equal(count, 0);
    });
  });

  describe('once', () => {
    it('calls listener only once', () => {
      const e = new CompactionEventEmitter();
      let count = 0;
      e.once('compact-start', () => count++);
      e.emit('compact-start', {});
      e.emit('compact-start', {});
      assert.equal(count, 1);
    });
  });

  describe('listenerCount', () => {
    it('returns 0 for no listeners', () => {
      const e = new CompactionEventEmitter();
      assert.equal(e.listenerCount('compact-start'), 0);
    });

    it('counts registered listeners', () => {
      const e = new CompactionEventEmitter();
      e.on('compact-start', () => {});
      e.on('compact-start', () => {});
      assert.equal(e.listenerCount('compact-start'), 2);
    });
  });

  describe('removeAllListeners', () => {
    it('removes all listeners for event', () => {
      const e = new CompactionEventEmitter();
      e.on('compact-start', () => {});
      e.on('compact-start', () => {});
      e.removeAllListeners('compact-start');
      assert.equal(e.listenerCount('compact-start'), 0);
    });
  });
});
