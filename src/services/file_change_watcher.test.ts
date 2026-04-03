/**
 * Tests for FileChangeWatcher
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FileChangeWatcher, ChangeEvent } from './file_change_watcher.js';

describe('FileChangeWatcher', () => {
  describe('subscribe and notify', () => {
    it('does not invoke handler before notify', () => {
      const watcher = new FileChangeWatcher();
      let called = false;
      watcher.subscribe('/src/foo.ts', () => { called = true; });
      assert.equal(called, false);
    });

    it('invokes handler on notify for subscribed path', () => {
      const watcher = new FileChangeWatcher();
      let received: ChangeEvent | null = null;
      watcher.subscribe('/src/foo.ts', (e) => { received = e; });
      watcher.notify('/src/foo.ts', 'modified');
      assert.ok(received !== null);
      assert.equal((received as ChangeEvent).path, '/src/foo.ts');
      assert.equal((received as ChangeEvent).type, 'modified');
    });

    it('does not invoke handler for different path', () => {
      const watcher = new FileChangeWatcher();
      let called = false;
      watcher.subscribe('/src/foo.ts', () => { called = true; });
      watcher.notify('/src/bar.ts', 'modified');
      assert.equal(called, false);
    });

    it('invokes multiple handlers for same path', () => {
      const watcher = new FileChangeWatcher();
      let count = 0;
      watcher.subscribe('/src/foo.ts', () => count++);
      watcher.subscribe('/src/foo.ts', () => count++);
      watcher.notify('/src/foo.ts', 'modified');
      assert.equal(count, 2);
    });

    it('handles created event type', () => {
      const watcher = new FileChangeWatcher();
      let eventType: string | null = null;
      watcher.subscribe('/new.ts', (e) => { eventType = e.type; });
      watcher.notify('/new.ts', 'created');
      assert.equal(eventType, 'created');
    });

    it('handles deleted event type', () => {
      const watcher = new FileChangeWatcher();
      let eventType: string | null = null;
      watcher.subscribe('/old.ts', (e) => { eventType = e.type; });
      watcher.notify('/old.ts', 'deleted');
      assert.equal(eventType, 'deleted');
    });
  });

  describe('unsubscribe', () => {
    it('stops invoking handler after unsubscribe', () => {
      const watcher = new FileChangeWatcher();
      let count = 0;
      const token = watcher.subscribe('/src/foo.ts', () => count++);
      watcher.notify('/src/foo.ts', 'modified');
      watcher.unsubscribe(token);
      watcher.notify('/src/foo.ts', 'modified');
      assert.equal(count, 1);
    });

    it('unsubscribe unknown token is no-op', () => {
      const watcher = new FileChangeWatcher();
      assert.doesNotThrow(() => watcher.unsubscribe('non-existent-token'));
    });

    it('does not affect other handlers for same path', () => {
      const watcher = new FileChangeWatcher();
      let count1 = 0;
      let count2 = 0;
      const token = watcher.subscribe('/src/foo.ts', () => count1++);
      watcher.subscribe('/src/foo.ts', () => count2++);
      watcher.unsubscribe(token);
      watcher.notify('/src/foo.ts', 'modified');
      assert.equal(count1, 0);
      assert.equal(count2, 1);
    });
  });

  describe('getSubscriptionCount', () => {
    it('returns 0 for unregistered path', () => {
      const watcher = new FileChangeWatcher();
      assert.equal(watcher.getSubscriptionCount('/foo.ts'), 0);
    });

    it('increments on each subscribe', () => {
      const watcher = new FileChangeWatcher();
      watcher.subscribe('/foo.ts', () => {});
      assert.equal(watcher.getSubscriptionCount('/foo.ts'), 1);
      watcher.subscribe('/foo.ts', () => {});
      assert.equal(watcher.getSubscriptionCount('/foo.ts'), 2);
    });

    it('decrements on unsubscribe', () => {
      const watcher = new FileChangeWatcher();
      const token = watcher.subscribe('/foo.ts', () => {});
      watcher.unsubscribe(token);
      assert.equal(watcher.getSubscriptionCount('/foo.ts'), 0);
    });
  });

  describe('clearAll', () => {
    it('removes all subscriptions', () => {
      const watcher = new FileChangeWatcher();
      let count = 0;
      watcher.subscribe('/a.ts', () => count++);
      watcher.subscribe('/b.ts', () => count++);
      watcher.clearAll();
      watcher.notify('/a.ts', 'modified');
      watcher.notify('/b.ts', 'modified');
      assert.equal(count, 0);
    });
  });
});
