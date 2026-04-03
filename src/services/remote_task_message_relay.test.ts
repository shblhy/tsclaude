import { describe, it, expect } from 'vitest';
import { RemoteTaskMessageRelay } from './remote_task_message_relay';

describe('RemoteTaskMessageRelay', () => {
  describe('relay', () => {
    it('stores message associated with task id', () => {
      const relay = new RemoteTaskMessageRelay();
      relay.relay('task1', { type: 'text', content: 'hello' });
      expect(relay.getMessages('task1').length).toBe(1);
    });

    it('appends multiple messages in order', () => {
      const relay = new RemoteTaskMessageRelay();
      relay.relay('task1', { type: 'text', content: 'first' });
      relay.relay('task1', { type: 'text', content: 'second' });
      const msgs = relay.getMessages('task1');
      expect(msgs[0].content).toBe('first');
      expect(msgs[1].content).toBe('second');
    });

    it('separates messages by task id', () => {
      const relay = new RemoteTaskMessageRelay();
      relay.relay('t1', { type: 'text', content: 'a' });
      relay.relay('t2', { type: 'text', content: 'b' });
      expect(relay.getMessages('t1').length).toBe(1);
      expect(relay.getMessages('t2').length).toBe(1);
    });
  });

  describe('getMessages', () => {
    it('returns empty array for unknown task', () => {
      const relay = new RemoteTaskMessageRelay();
      expect(relay.getMessages('unknown')).toEqual([]);
    });
  });

  describe('hasMessages', () => {
    it('returns false when no messages', () => {
      const relay = new RemoteTaskMessageRelay();
      expect(relay.hasMessages('x')).toBe(false);
    });

    it('returns true after relay', () => {
      const relay = new RemoteTaskMessageRelay();
      relay.relay('x', { type: 'text', content: 'hi' });
      expect(relay.hasMessages('x')).toBe(true);
    });
  });

  describe('flush', () => {
    it('returns and clears all messages for task', () => {
      const relay = new RemoteTaskMessageRelay();
      relay.relay('t1', { type: 'text', content: 'msg' });
      const flushed = relay.flush('t1');
      expect(flushed.length).toBe(1);
      expect(relay.getMessages('t1')).toEqual([]);
    });

    it('returns empty array for unknown task', () => {
      const relay = new RemoteTaskMessageRelay();
      expect(relay.flush('none')).toEqual([]);
    });
  });

  describe('taskCount', () => {
    it('counts distinct tasks', () => {
      const relay = new RemoteTaskMessageRelay();
      relay.relay('t1', { type: 'text', content: 'a' });
      relay.relay('t2', { type: 'text', content: 'b' });
      relay.relay('t1', { type: 'text', content: 'c' });
      expect(relay.taskCount()).toBe(2);
    });
  });
});
