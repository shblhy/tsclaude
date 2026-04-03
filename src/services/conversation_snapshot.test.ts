/**
 * 测试：ConversationSnapshot - 对话快照管理
 */

import { describe, it, expect } from 'bun:test';
import { ConversationSnapshot, type Message } from './conversation_snapshot';

describe('ConversationSnapshot', () => {
  it('should create snapshot of messages', () => {
    const messages: Message[] = [
      { role: 'user', content: 'hello' },
      { role: 'assistant', content: 'hi there' },
    ];

    const snapshot = new ConversationSnapshot(messages);
    expect(snapshot.getMessages()).toHaveLength(2);
  });

  it('should generate unique snapshot id', () => {
    const s1 = new ConversationSnapshot([]);
    const s2 = new ConversationSnapshot([]);

    expect(s1.getId()).not.toBe(s2.getId());
    expect(s1.getId()).toMatch(/^snap_/);
  });

  it('should store metadata', () => {
    const snapshot = new ConversationSnapshot([], {
      label: 'Before refactor',
      tags: ['important'],
    });

    const meta = snapshot.getMetadata();
    expect(meta.label).toBe('Before refactor');
    expect(meta.tags).toContain('important');
  });

  it('should track creation timestamp', () => {
    const snapshot = new ConversationSnapshot([]);
    const meta = snapshot.getMetadata();

    expect(meta.createdAt).toBeDefined();
    expect(typeof meta.createdAt).toBe('number');
  });

  it('should restore messages from snapshot', () => {
    const original: Message[] = [
      { role: 'user', content: 'test' },
      { role: 'assistant', content: 'response' },
    ];

    const snapshot = new ConversationSnapshot(original);
    const restored = snapshot.restore();

    expect(restored).toHaveLength(2);
    expect(restored[0].content).toBe('test');
    expect(restored[1].content).toBe('response');
  });

  it('should not mutate original messages', () => {
    const original: Message[] = [{ role: 'user', content: 'original' }];
    const snapshot = new ConversationSnapshot(original);

    original[0].content = 'modified';
    const restored = snapshot.restore();

    expect(restored[0].content).toBe('original');
  });
});
