import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolCallIdTracker } from './tool_call_id_tracker.js';

describe('ToolCallIdTracker', () => {
  describe('generate', () => {
    it('returns non-empty id', () => {
      const t = new ToolCallIdTracker();
      assert.ok(t.generate().length > 0);
    });

    it('generates unique ids', () => {
      const t = new ToolCallIdTracker();
      const ids = new Set([t.generate(), t.generate(), t.generate()]);
      assert.equal(ids.size, 3);
    });
  });

  describe('track', () => {
    it('tracks tool call by id', () => {
      const t = new ToolCallIdTracker();
      const id = t.generate();
      t.track(id, 'readFile', { path: '/tmp/a' });
      assert.ok(t.isTracked(id));
    });
  });

  describe('isTracked', () => {
    it('returns false for unknown id', () => {
      const t = new ToolCallIdTracker();
      assert.ok(!t.isTracked('unknown-id'));
    });

    it('returns true after tracking', () => {
      const t = new ToolCallIdTracker();
      const id = 'call-123';
      t.track(id, 'writeFile', {});
      assert.ok(t.isTracked(id));
    });
  });

  describe('getCall', () => {
    it('returns tracked call info', () => {
      const t = new ToolCallIdTracker();
      t.track('id-1', 'bash', { command: 'ls' });
      const call = t.getCall('id-1');
      assert.equal(call?.toolName, 'bash');
    });

    it('returns null for unknown id', () => {
      const t = new ToolCallIdTracker();
      assert.equal(t.getCall('missing'), null);
    });
  });

  describe('markComplete', () => {
    it('marks call as completed', () => {
      const t = new ToolCallIdTracker();
      t.track('id-1', 'read', {});
      t.markComplete('id-1', 'result data');
      const call = t.getCall('id-1');
      assert.ok(call?.completed);
      assert.equal(call?.result, 'result data');
    });
  });

  describe('getPendingCount', () => {
    it('returns 0 initially', () => {
      const t = new ToolCallIdTracker();
      assert.equal(t.getPendingCount(), 0);
    });

    it('increments on track, decrements on complete', () => {
      const t = new ToolCallIdTracker();
      t.track('id-1', 'tool', {});
      t.track('id-2', 'tool', {});
      assert.equal(t.getPendingCount(), 2);
      t.markComplete('id-1', null);
      assert.equal(t.getPendingCount(), 1);
    });
  });

  describe('reset', () => {
    it('clears all tracked calls', () => {
      const t = new ToolCallIdTracker();
      t.track('id-1', 'tool', {});
      t.reset();
      assert.ok(!t.isTracked('id-1'));
      assert.equal(t.getPendingCount(), 0);
    });
  });
});
