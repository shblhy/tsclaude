import { describe, it, expect } from 'bun:test';
import { MessageCompactor } from './message_compactor.js';

describe('MessageCompactor', () => {
  it('should keep recent messages', () => {
    const compactor = new MessageCompactor(3);
    const messages = [
      { role: 'user', content: 'msg1' },
      { role: 'assistant', content: 'reply1' },
      { role: 'user', content: 'msg2' },
      { role: 'assistant', content: 'reply2' }
    ];
    const result = compactor.compact(messages);
    expect(result.length).toBe(3);
    expect(result[0].content).toContain('msg1');
  });

  it('should preserve system messages', () => {
    const compactor = new MessageCompactor(2);
    const messages = [
      { role: 'system', content: '[REDACTED]' },
      { role: 'user', content: 'msg1' },
      { role: 'assistant', content: 'reply1' }
    ];
    const result = compactor.compact(messages);
    expect(result[0].role).toBe('system');
  });

  it('should create summary for removed messages', () => {
    const compactor = new MessageCompactor(2);
    const messages = [
      { role: 'user', content: 'old message' },
      { role: 'assistant', content: 'old reply' },
      { role: 'user', content: 'recent' }
    ];
    const result = compactor.compact(messages);
    expect(result[0].content).toContain('Earlier conversation');
  });
});
