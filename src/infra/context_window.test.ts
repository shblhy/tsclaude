import { describe, it } from 'node:test';
import * as assert from 'node:assert';
import { ContextWindow } from './context_window.js';

describe('ContextWindow', () => {
  it('should create context window with max tokens', () => {
    const window = new ContextWindow(1000);
    assert.strictEqual(window.getMaxTokens(), 1000);
    assert.strictEqual(window.getCurrentTokens(), 0);
  });

  it('should add messages and track tokens', () => {
    const window = new ContextWindow(1000);
    window.addMessage({ role: 'user', content: 'Hello' });

    assert.strictEqual(window.getMessageCount(), 1);
    assert.ok(window.getCurrentTokens() > 0);
  });

  it('should check if message fits', () => {
    const window = new ContextWindow(100);
    const smallMsg = { role: 'user', content: 'Hi' };
    const largeMsg = { role: 'user', content: 'x'.repeat(500) };

    assert.strictEqual(window.canFit(smallMsg), true);
    assert.strictEqual(window.canFit(largeMsg), false);
  });

  it('should get remaining capacity', () => {
    const window = new ContextWindow(1000);
    window.addMessage({ role: 'user', content: 'Hello world' });

    const remaining = window.getRemainingTokens();
    assert.ok(remaining < 1000);
    assert.ok(remaining > 0);
  });

  it('should clear all messages', () => {
    const window = new ContextWindow(1000);
    window.addMessage({ role: 'user', content: 'Test' });
    window.clear();

    assert.strictEqual(window.getMessageCount(), 0);
    assert.strictEqual(window.getCurrentTokens(), 0);
  });

  it('should get all messages', () => {
    const window = new ContextWindow(1000);
    const msg1 = { role: 'user', content: 'First' };
    const msg2 = { role: 'assistant', content: 'Second' };

    window.addMessage(msg1);
    window.addMessage(msg2);

    const messages = window.getMessages();
    assert.strictEqual(messages.length, 2);
    assert.deepStrictEqual(messages[0], msg1);
    assert.deepStrictEqual(messages[1], msg2);
  });

  it('should remove oldest messages when full', () => {
    const window = new ContextWindow(50);
    window.addMessage({ role: 'user', content: 'First message' });
    window.addMessage({ role: 'user', content: 'Second message' });

    const removed = window.removeOldest(1);
    assert.strictEqual(removed, 1);
    assert.strictEqual(window.getMessageCount(), 1);
  });
});
