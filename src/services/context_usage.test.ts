import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { estimateTokens, analyzeContextUsage } from './context_usage.ts';

describe('estimateTokens', () => {
  it('returns 0 for empty string', () => {
    assert.equal(estimateTokens(''), 0);
  });

  it('returns positive value for non-empty string', () => {
    assert.ok(estimateTokens('hello world') > 0);
  });

  it('longer text produces more tokens', () => {
    const short = estimateTokens('hello');
    const long = estimateTokens('hello world this is a long sentence with many words');
    assert.ok(long > short);
  });
});

describe('analyzeContextUsage', () => {
  it('returns zero totals for empty messages', () => {
    const report = analyzeContextUsage('', []);
    assert.equal(report.totalTokens, 0);
    assert.equal(report.messageCount, 0);
    assert.equal(report.turnBreakdown.length, 0);
  });

  it('counts system prompt tokens', () => {
    const report = analyzeContextUsage('You are a helpful assistant.', []);
    assert.ok(report.systemTokens > 0);
    assert.equal(report.messageTokens, 0);
  });

  it('counts message tokens', () => {
    const messages = [{ role: 'user' as const, content: 'Hello, how are you?' }];
    const report = analyzeContextUsage('', messages);
    assert.ok(report.messageTokens > 0);
    assert.equal(report.messageCount, 1);
  });

  it('total = system + message tokens', () => {
    const systemPrompt = 'You are an assistant.';
    const messages = [{ role: 'user' as const, content: 'Hi there.' }];
    const report = analyzeContextUsage(systemPrompt, messages);
    assert.equal(report.totalTokens, report.systemTokens + report.messageTokens);
  });

  it('includes turn breakdown for each message', () => {
    const messages = [
      { role: 'user' as const, content: 'First message' },
      { role: 'assistant' as const, content: 'Second message' },
    ];
    const report = analyzeContextUsage('', messages);
    assert.equal(report.turnBreakdown.length, 2);
    assert.equal(report.turnBreakdown[0].role, 'user');
    assert.equal(report.turnBreakdown[1].role, 'assistant');
  });

  it('detects tool_result blocks and counts them', () => {
    const messages = [{
      role: 'user' as const,
      content: [{ type: 'tool_result' as const, tool_use_id: 'id', content: 'result text' }],
    }];
    const report = analyzeContextUsage('', messages);
    assert.ok(report.toolResultTokens > 0);
  });

  it('systemPct + messagePct ~= 100', () => {
    const report = analyzeContextUsage('System prompt text.', [
      { role: 'user' as const, content: 'User message text.' },
    ]);
    // Due to rounding they may not be exactly 100 but should be close
    assert.ok(report.systemPct + report.messagePct >= 99);
    assert.ok(report.systemPct + report.messagePct <= 101);
  });

  it('systemPct is 0 for empty system prompt', () => {
    const report = analyzeContextUsage('', [{ role: 'user' as const, content: 'text' }]);
    assert.equal(report.systemPct, 0);
  });
});
