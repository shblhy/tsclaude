import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConfigPriorityMerger } from './config_priority_merger';

describe('ConfigPriorityMerger', () => {
  it('should merge layers in priority order (higher index wins)', () => {
    const merger = new ConfigPriorityMerger();
    const result = merger.merge([
      { name: 'base', config: { timeout: 30, model: 'haiku' } },
      { name: 'user', config: { model: 'sonnet' } },
    ]);
    assert.equal(result.timeout, 30);
    assert.equal(result.model, 'sonnet');
  });

  it('should handle 6 layers matching Claude Code priority', () => {
    const merger = new ConfigPriorityMerger();
    const result = merger.merge([
      { name: 'policy', config: { maxTokens: 100000 } },
      { name: 'flag', config: { verbose: true } },
      { name: 'user', config: { model: 'sonnet', maxTokens: 50000 } },
      { name: 'project', config: { model: 'haiku' } },
      { name: 'local', config: { debug: false } },
      { name: 'command', config: { model: 'opus', debug: true } },
    ]);
    // policy maxTokens is NOT overridden by user (policy is first, command is last)
    // With higher-index-wins, command wins for model/debug, user wins maxTokens over policy
    assert.equal(result.model, 'opus');
    assert.equal(result.debug, true);
  });

  it('should track which layer each key came from', () => {
    const merger = new ConfigPriorityMerger();
    merger.merge([
      { name: 'user', config: { a: 1 } },
      { name: 'command', config: { b: 2 } },
    ]);
    const sources = merger.sources();
    assert.equal(sources['a'], 'user');
    assert.equal(sources['b'], 'command');
  });

  it('should deep-merge nested objects', () => {
    const merger = new ConfigPriorityMerger();
    const result = merger.merge([
      { name: 'base', config: { permissions: { allow: ['Read'], deny: [] } } },
      { name: 'user', config: { permissions: { deny: ['Bash(rm:*)'] } } },
    ]);
    assert.deepEqual((result.permissions as any).allow, ['Read']);
    assert.deepEqual((result.permissions as any).deny, ['Bash(rm:*)']);
  });

  it('should not deep-merge arrays (higher priority array replaces)', () => {
    const merger = new ConfigPriorityMerger({ arrayMerge: 'replace' });
    const result = merger.merge([
      { name: 'base', config: { tools: ['Read', 'Write'] } },
      { name: 'user', config: { tools: ['Bash'] } },
    ]);
    assert.deepEqual(result.tools, ['Bash']);
  });

  it('should report effective config with all layer contributions', () => {
    const merger = new ConfigPriorityMerger();
    merger.merge([
      { name: 'a', config: { x: 1, y: 2 } },
      { name: 'b', config: { y: 3, z: 4 } },
    ]);
    const report = merger.report();
    assert.ok(report.includes('a'));
    assert.ok(report.includes('b'));
  });

  it('should support policy layer that locks certain keys', () => {
    const merger = new ConfigPriorityMerger({ policyLayer: 'policy' });
    const result = merger.merge([
      { name: 'policy', config: { model: 'haiku' } },
      { name: 'user', config: { model: 'opus' } },
    ]);
    // policy layer locks model
    assert.equal(result.model, 'haiku');
  });
});
