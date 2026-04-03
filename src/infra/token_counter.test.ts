import { describe, it } from 'node:test';
import * as assert from 'node:assert';
import { TokenCounter } from './token_counter.js';

describe('TokenCounter', () => {
  it('should count tokens for simple text', () => {
    const counter = new TokenCounter();
    const count = counter.count('Hello world');
    assert.ok(count > 0);
    assert.ok(count < 10);
  });

  it('should estimate tokens using character-based heuristic', () => {
    const counter = new TokenCounter();
    const text = 'a'.repeat(100);
    const count = counter.count(text);
    assert.ok(count > 20 && count < 30); // ~4 chars per token
  });

  it('should count tokens for messages array', () => {
    const counter = new TokenCounter();
    const messages = [
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi there!' }
    ];
    const count = counter.countMessages(messages);
    assert.ok(count > 0);
  });

  it('should track cumulative usage', () => {
    const counter = new TokenCounter();
    counter.addUsage({ input: 100, output: 50 });
    counter.addUsage({ input: 200, output: 75 });

    const total = counter.getTotalUsage();
    assert.strictEqual(total.input, 300);
    assert.strictEqual(total.output, 125);
    assert.strictEqual(total.total, 425);
  });

  it('should reset usage', () => {
    const counter = new TokenCounter();
    counter.addUsage({ input: 100, output: 50 });
    counter.reset();

    const total = counter.getTotalUsage();
    assert.strictEqual(total.input, 0);
    assert.strictEqual(total.output, 0);
  });
});
