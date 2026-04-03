/**
 * CompletionEngine TDD 测试
 * REPL Tab 补全引擎：命令/工具/自定义源
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompletionEngine } from './completion_engine.js';

describe('CompletionEngine', () => {
  it('empty input returns empty array', () => {
    const ce = new CompletionEngine();
    ce.addCommands([{ name: '/help', description: 'Help' }]);
    assert.deepEqual(ce.complete(''), []);
  });

  it('slash prefix completes commands', () => {
    const ce = new CompletionEngine();
    ce.addCommands([
      { name: '/help', description: 'Show help' },
      { name: '/compact', description: 'Compact context' },
    ]);
    const results = ce.complete('/h');
    assert.equal(results.length, 1);
    assert.equal(results[0].text, '/help');
    assert.equal(results[0].kind, 'command');
  });

  it('slash completion is case-insensitive', () => {
    const ce = new CompletionEngine();
    ce.addCommands([{ name: '/Help', description: 'Help' }]);
    const results = ce.complete('/h');
    assert.equal(results.length, 1);
  });

  it('@ prefix completes tool names', () => {
    const ce = new CompletionEngine();
    ce.addTools(['Read', 'Write', 'Bash']);
    const results = ce.complete('@Re');
    assert.equal(results.length, 1);
    assert.equal(results[0].text, '@Read');
    assert.equal(results[0].kind, 'tool');
  });

  it('@ tool completion is case-insensitive', () => {
    const ce = new CompletionEngine();
    ce.addTools(['BashTool']);
    const results = ce.complete('@bash');
    assert.equal(results.length, 1);
  });

  it('non-slash non-@ input returns empty', () => {
    const ce = new CompletionEngine();
    ce.addCommands([{ name: '/help', description: 'Help' }]);
    const results = ce.complete('help');
    assert.deepEqual(results, []);
  });

  it('results are alphabetically sorted', () => {
    const ce = new CompletionEngine();
    ce.addCommands([
      { name: '/zzz', description: 'Z' },
      { name: '/aaa', description: 'A' },
    ]);
    const results = ce.complete('/');
    assert.equal(results[0].text, '/aaa');
    assert.equal(results[1].text, '/zzz');
  });

  it('addSource registers custom completion source', () => {
    const ce = new CompletionEngine();
    ce.addSource('model', (prefix) => {
      if ('claude'.startsWith(prefix.toLowerCase())) {
        return [{ text: 'claude-3-5-sonnet', description: 'Model', kind: 'model' }];
      }
      return [];
    });
    const results = ce.complete('cla', 'model');
    assert.equal(results.length, 1);
    assert.equal(results[0].kind, 'model');
  });

  it('unknown source name returns empty', () => {
    const ce = new CompletionEngine();
    const results = ce.complete('x', 'nonexistent');
    assert.deepEqual(results, []);
  });

  it('clear removes all commands and tools', () => {
    const ce = new CompletionEngine();
    ce.addCommands([{ name: '/help', description: 'Help' }]);
    ce.addTools(['Read']);
    ce.clear();
    assert.deepEqual(ce.complete('/h'), []);
    assert.deepEqual(ce.complete('@Re'), []);
  });

  it('complete description is included', () => {
    const ce = new CompletionEngine();
    ce.addCommands([{ name: '/help', description: 'Show help docs' }]);
    const results = ce.complete('/help');
    assert.equal(results[0].description, 'Show help docs');
  });
});
