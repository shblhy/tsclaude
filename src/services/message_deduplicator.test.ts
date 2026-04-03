import { describe, it } from 'node:test';
import assert from 'node:assert';
import { MessageDeduplicator } from './message_deduplicator.js';

describe('MessageDeduplicator', () => {
  it('should detect duplicate messages', () => {
    const dedup = new MessageDeduplicator();
    const msg = { role: 'user', content: 'Hello' };

    assert.strictEqual(dedup.isDuplicate(msg), false);
    assert.strictEqual(dedup.isDuplicate(msg), true);
  });

  it('should allow different messages', () => {
    const dedup = new MessageDeduplicator();

    assert.strictEqual(dedup.isDuplicate({ role: 'user', content: 'Hello' }), false);
    assert.strictEqual(dedup.isDuplicate({ role: 'user', content: 'World' }), false);
  });

  it('should filter duplicate messages', () => {
    const dedup = new MessageDeduplicator();
    const messages = [
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi' },
      { role: 'user', content: 'Hello' },
      { role: 'user', content: 'World' },
    ];

    const filtered = dedup.filter(messages);

    assert.strictEqual(filtered.length, 3);
    assert.strictEqual(filtered[0].content, 'Hello');
    assert.strictEqual(filtered[1].content, 'Hi');
    assert.strictEqual(filtered[2].content, 'World');
  });

  it('should respect window size', () => {
    const dedup = new MessageDeduplicator({ windowSize: 2 });

    dedup.isDuplicate({ role: 'user', content: 'A' });
    dedup.isDuplicate({ role: 'user', content: 'B' });
    dedup.isDuplicate({ role: 'user', content: 'C' });

    assert.strictEqual(dedup.isDuplicate({ role: 'user', content: 'A' }), false);
  });

  it('should clear history', () => {
    const dedup = new MessageDeduplicator();

    dedup.isDuplicate({ role: 'user', content: 'Hello' });
    dedup.clear();

    assert.strictEqual(dedup.isDuplicate({ role: 'user', content: 'Hello' }), false);
  });

  it('should handle complex messages', () => {
    const dedup = new MessageDeduplicator();
    const msg = {
      role: 'user',
      content: 'Complex message with special chars: !@#$%',
    };

    assert.strictEqual(dedup.isDuplicate(msg), false);
    assert.strictEqual(dedup.isDuplicate(msg), true);
  });

  it('should get duplicate count', () => {
    const dedup = new MessageDeduplicator();

    dedup.isDuplicate({ role: 'user', content: 'Hello' });
    dedup.isDuplicate({ role: 'user', content: 'Hello' });
    dedup.isDuplicate({ role: 'user', content: 'Hello' });

    assert.strictEqual(dedup.getDuplicateCount(), 2);
  });
});
