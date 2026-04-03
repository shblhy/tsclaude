import { describe, it, expect } from 'vitest';
import { BridgePendingApprovalQueue } from './bridge_pending_approval_queue';

describe('BridgePendingApprovalQueue', () => {
  describe('enqueue / size', () => {
    it('starts empty', () => {
      const q = new BridgePendingApprovalQueue();
      expect(q.size()).toBe(0);
    });

    it('increases size after enqueue', () => {
      const q = new BridgePendingApprovalQueue();
      q.enqueue({ id: 'r1', toolName: 'Bash', input: {}, sessionId: 's1' });
      expect(q.size()).toBe(1);
    });
  });

  describe('peek', () => {
    it('returns first item without removing', () => {
      const q = new BridgePendingApprovalQueue();
      q.enqueue({ id: 'r1', toolName: 'Read', input: {}, sessionId: 's1' });
      q.enqueue({ id: 'r2', toolName: 'Write', input: {}, sessionId: 's1' });
      expect(q.peek()?.id).toBe('r1');
      expect(q.size()).toBe(2);
    });

    it('returns null when empty', () => {
      expect(new BridgePendingApprovalQueue().peek()).toBeNull();
    });
  });

  describe('dequeue', () => {
    it('removes and returns front item', () => {
      const q = new BridgePendingApprovalQueue();
      q.enqueue({ id: 'r1', toolName: 'Bash', input: {}, sessionId: 's1' });
      const item = q.dequeue();
      expect(item?.id).toBe('r1');
      expect(q.size()).toBe(0);
    });

    it('returns null when empty', () => {
      expect(new BridgePendingApprovalQueue().dequeue()).toBeNull();
    });
  });

  describe('findById', () => {
    it('finds existing request', () => {
      const q = new BridgePendingApprovalQueue();
      q.enqueue({ id: 'r5', toolName: 'Glob', input: {}, sessionId: 's2' });
      expect(q.findById('r5')?.toolName).toBe('Glob');
    });

    it('returns null for unknown id', () => {
      expect(new BridgePendingApprovalQueue().findById('nope')).toBeNull();
    });
  });

  describe('removeById', () => {
    it('removes specific item by id', () => {
      const q = new BridgePendingApprovalQueue();
      q.enqueue({ id: 'a', toolName: 'Read', input: {}, sessionId: 's1' });
      q.enqueue({ id: 'b', toolName: 'Write', input: {}, sessionId: 's1' });
      q.removeById('a');
      expect(q.size()).toBe(1);
      expect(q.peek()?.id).toBe('b');
    });

    it('does nothing for unknown id', () => {
      const q = new BridgePendingApprovalQueue();
      q.enqueue({ id: 'x', toolName: 'Bash', input: {}, sessionId: 's1' });
      q.removeById('unknown');
      expect(q.size()).toBe(1);
    });
  });

  describe('clear', () => {
    it('empties the queue', () => {
      const q = new BridgePendingApprovalQueue();
      q.enqueue({ id: '1', toolName: 'Bash', input: {}, sessionId: 's1' });
      q.enqueue({ id: '2', toolName: 'Read', input: {}, sessionId: 's1' });
      q.clear();
      expect(q.size()).toBe(0);
    });
  });

  describe('listBySession', () => {
    it('returns only requests for given session', () => {
      const q = new BridgePendingApprovalQueue();
      q.enqueue({ id: '1', toolName: 'Bash', input: {}, sessionId: 'sa' });
      q.enqueue({ id: '2', toolName: 'Read', input: {}, sessionId: 'sb' });
      q.enqueue({ id: '3', toolName: 'Write', input: {}, sessionId: 'sa' });
      const result = q.listBySession('sa');
      expect(result.map(r => r.id)).toEqual(['1', '3']);
    });
  });
});
