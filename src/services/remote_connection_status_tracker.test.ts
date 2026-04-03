import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RemoteConnectionStatusTracker } from './remote_connection_status_tracker.ts';

describe('RemoteConnectionStatusTracker', () => {
  describe('initial state', () => {
    it('starts-disconnected', () => {
      const tracker = new RemoteConnectionStatusTracker();
      assert.equal(tracker.getStatus(), 'disconnected');
    });
  });

  describe('setStatus', () => {
    it('transitions-to-connecting', () => {
      const tracker = new RemoteConnectionStatusTracker();
      tracker.setStatus('connecting');
      assert.equal(tracker.getStatus(), 'connecting');
    });

    it('transitions-to-connected', () => {
      const tracker = new RemoteConnectionStatusTracker();
      tracker.setStatus('connected');
      assert.equal(tracker.getStatus(), 'connected');
    });

    it('transitions-to-reconnecting', () => {
      const tracker = new RemoteConnectionStatusTracker();
      tracker.setStatus('reconnecting');
      assert.equal(tracker.getStatus(), 'reconnecting');
    });
  });

  describe('isConnected', () => {
    it('true-when-connected', () => {
      const tracker = new RemoteConnectionStatusTracker();
      tracker.setStatus('connected');
      assert.equal(tracker.isConnected(), true);
    });

    it('false-when-disconnected', () => {
      const tracker = new RemoteConnectionStatusTracker();
      assert.equal(tracker.isConnected(), false);
    });

    it('false-when-connecting', () => {
      const tracker = new RemoteConnectionStatusTracker();
      tracker.setStatus('connecting');
      assert.equal(tracker.isConnected(), false);
    });
  });

  describe('getStatusHistory', () => {
    it('records-status-changes', () => {
      const tracker = new RemoteConnectionStatusTracker();
      tracker.setStatus('connecting');
      tracker.setStatus('connected');
      const history = tracker.getStatusHistory();
      assert.ok(history.length >= 2);
    });

    it('initial-state-in-history', () => {
      const tracker = new RemoteConnectionStatusTracker();
      const history = tracker.getStatusHistory();
      assert.ok(history.length >= 1);
      assert.equal(history[0].status, 'disconnected');
    });
  });

  describe('getConnectionDuration', () => {
    it('returns-null-when-not-connected', () => {
      const tracker = new RemoteConnectionStatusTracker();
      assert.equal(tracker.getConnectionDuration(), null);
    });

    it('returns-positive-when-connected', () => {
      const tracker = new RemoteConnectionStatusTracker();
      tracker.setStatus('connected');
      const duration = tracker.getConnectionDuration();
      assert.ok(duration !== null && duration >= 0);
    });
  });
});
