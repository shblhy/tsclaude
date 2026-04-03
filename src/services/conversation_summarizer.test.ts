import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ConversationSummarizer } from './conversation_summarizer.js';

describe('ConversationSummarizer', () => {
  it('should summarize single message', () => {
    const summarizer = new ConversationSummarizer();
    const messages = [
      { role: 'user', content: 'Hello, how are you?' },
    ];

    const summary = summarizer.summarize(messages);
    assert.ok(summary.length > 0);
    assert.ok(summary.includes('user'));
  });

  it('should summarize conversation', () => {
    const summarizer = new ConversationSummarizer();
    const messages = [
      { role: 'user', content: 'Create a function to add two numbers' },
      { role: 'assistant', content: 'Here is the function: function add(a, b) { return a + b; }' },
      { role: 'user', content: 'Now add error handling' },
    ];

    const summary = summarizer.summarize(messages);
    assert.ok(summary.length > 0);
    assert.ok(summary.includes('function'));
  });

  it('should respect max length', () => {
    const summarizer = new ConversationSummarizer({ maxLength: 50 });
    const messages = [
      { role: 'user', content: 'a'.repeat(1000) },
    ];

    const summary = summarizer.summarize(messages);
    assert.ok(summary.length <= 53);
  });

  it('should extract key topics', () => {
    const summarizer = new ConversationSummarizer();
    const messages = [
      { role: 'user', content: 'Create a React component for user authentication' },
      { role: 'assistant', content: 'I will create a login form component' },
    ];

    const topics = summarizer.extractTopics(messages);
    assert.ok(topics.length > 0);
  });

  it('should count messages by role', () => {
    const summarizer = new ConversationSummarizer();
    const messages = [
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi' },
      { role: 'user', content: 'How are you?' },
    ];

    const stats = summarizer.getStats(messages);
    assert.strictEqual(stats.userMessages, 2);
    assert.strictEqual(stats.assistantMessages, 1);
    assert.strictEqual(stats.totalMessages, 3);
  });

  it('should estimate token count', () => {
    const summarizer = new ConversationSummarizer();
    const messages = [
      { role: 'user', content: 'Hello world' },
    ];

    const stats = summarizer.getStats(messages);
    assert.ok(stats.estimatedTokens > 0);
  });

  it('should handle empty messages', () => {
    const summarizer = new ConversationSummarizer();
    const summary = summarizer.summarize([]);
    assert.strictEqual(summary, 'No messages');
  });
});
