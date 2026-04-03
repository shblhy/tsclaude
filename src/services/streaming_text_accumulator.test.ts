import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StreamingTextAccumulator } from './streaming_text_accumulator';

describe('StreamingTextAccumulator', () => {
  it('should accumulate text delta events', () => {
    const acc = new StreamingTextAccumulator();
    acc.push({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'Hello' } });
    acc.push({ type: 'content_block_delta', delta: { type: 'text_delta', text: ', world' } });
    assert.equal(acc.text(), 'Hello, world');
  });

  it('should handle content_block_start', () => {
    const acc = new StreamingTextAccumulator();
    acc.push({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
    acc.push({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'Hi' } });
    assert.equal(acc.text(), 'Hi');
  });

  it('should track multiple content blocks by index', () => {
    const acc = new StreamingTextAccumulator();
    acc.push({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
    acc.push({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'First' } });
    acc.push({ type: 'content_block_start', index: 1, content_block: { type: 'text', text: '' } });
    acc.push({ type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text: 'Second' } });
    assert.equal(acc.textForBlock(0), 'First');
    assert.equal(acc.textForBlock(1), 'Second');
    assert.equal(acc.text(), 'FirstSecond');
  });

  it('should accumulate thinking deltas separately', () => {
    const acc = new StreamingTextAccumulator();
    acc.push({ type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '' } });
    acc.push({ type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: 'Let me think...' } });
    assert.equal(acc.thinkingText(), 'Let me think...');
  });

  it('should report isComplete when message_stop received', () => {
    const acc = new StreamingTextAccumulator();
    assert.equal(acc.isComplete(), false);
    acc.push({ type: 'message_stop' });
    assert.equal(acc.isComplete(), true);
  });

  it('should reset state on clear()', () => {
    const acc = new StreamingTextAccumulator();
    acc.push({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'Some text' } });
    acc.clear();
    assert.equal(acc.text(), '');
    assert.equal(acc.isComplete(), false);
  });

  it('should track total character count', () => {
    const acc = new StreamingTextAccumulator();
    acc.push({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'abc' } });
    acc.push({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'de' } });
    assert.equal(acc.charCount(), 5);
  });

  it('should collect all events pushed', () => {
    const acc = new StreamingTextAccumulator();
    const e1 = { type: 'content_block_delta', delta: { type: 'text_delta', text: 'x' } };
    const e2 = { type: 'message_stop' };
    acc.push(e1);
    acc.push(e2);
    assert.equal(acc.events().length, 2);
  });
});
