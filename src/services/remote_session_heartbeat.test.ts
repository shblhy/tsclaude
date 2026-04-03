import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RemoteSessionHeartbeat } from './remote_session_heartbeat.ts';

describe('RemoteSessionHeartbeat', () => {
  describe('isAlive', () => {
    it('alive-after-recent-ack', () => {
      const hb = new RemoteSessionHeartbeat({ timeoutMs: 10000 });
      hb.recordAck();
      assert.equal(hb.isAlive(), true);
    });

    it('dead-when-never-started', () => {
      const hb = new RemoteSessionHeartbeat({ timeoutMs: 100 });
      // No ack recorded, considered dead after timeout
      assert.equal(hb.isAlive(), false);
    });
  });

  describe('recordAck', () => {
    it('updates-last-ack-time', () => {
      const hb = new RemoteSessionHeartbeat({ timeoutMs: 10000 });
      const before = Date.now();
      hb.recordAck();
      const lastAck = hb.getLastAckTime();
      assert.ok(lastAck !== null && lastAck >= before);
    });
  });

  describe('getMissedBeats', () => {
    it('zero-after-ack', () => {
      const hb = new RemoteSessionHeartbeat({ timeoutMs: 10000 });
      hb.recordAck();
      hb.recordMiss();
      hb.recordAck();
      assert.equal(hb.getMissedBeats(), 0);
    });

    it('increments-on-miss', () => {
      const hb = new RemoteSessionHeartbeat({ timeoutMs: 10000 });
      hb.recordMiss();
      hb.recordMiss();
      assert.equal(hb.getMissedBeats(), 2);
    });
  });

  describe('shouldTerminate', () => {
    it('false-within-tolerance', () => {
      const hb = new RemoteSessionHeartbeat({ timeoutMs: 10000, maxMissed: 3 });
      hb.recordMiss();
      assert.equal(hb.shouldTerminate(), false);
    });

    it('true-beyond-tolerance', () => {
      const hb = new RemoteSessionHeartbeat({ timeoutMs: 10000, maxMissed: 2 });
      hb.recordMiss();
      hb.recordMiss();
      hb.recordMiss();
      assert.equal(hb.shouldTerminate(), true);
    });
  });

  describe('reset', () => {
    it('clears-missed-beats', () => {
      const hb = new RemoteSessionHeartbeat({ timeoutMs: 10000 });
      hb.recordMiss();
      hb.recordMiss();
      hb.reset();
      assert.equal(hb.getMissedBeats(), 0);
    });
  });
});
