/**
 * TDD: CommandAutoComplete - 命令自动补全引擎
 *
 * 对应 Claude Code 的 Tab 补全逻辑：
 * - Slash 命令补全（/hel → /help）
 * - 前缀匹配
 * - 模糊匹配（包含子串）
 * - 按匹配质量排序（精确 > 前缀 > 模糊）
 * - 文件路径补全支持
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CommandAutoComplete } from './command_auto_complete.js';

describe('CommandAutoComplete', () => {
  function makeAC() {
    const ac = new CommandAutoComplete();
    ac.registerCommands([
      'help', 'clear', 'compact', 'config', 'model',
      'memory', 'mcp', 'cost', 'exit', 'resume',
    ]);
    return ac;
  }

  it('should return exact match first', () => {
    const ac = makeAC();
    const results = ac.complete('/help');
    assert.equal(results[0], '/help');
  });

  it('should complete prefix match', () => {
    const ac = makeAC();
    const results = ac.complete('/co');
    assert.ok(results.includes('/cost'));
    assert.ok(results.includes('/compact'));
    assert.ok(results.includes('/config'));
  });

  it('should return empty for no match', () => {
    const ac = makeAC();
    const results = ac.complete('/xyz');
    assert.equal(results.length, 0);
  });

  it('should return all commands for bare slash', () => {
    const ac = makeAC();
    const results = ac.complete('/');
    assert.ok(results.length > 0);
  });

  it('should return empty for non-slash input', () => {
    const ac = makeAC();
    const results = ac.complete('hello');
    assert.equal(results.length, 0);
  });

  it('should include slash prefix in results', () => {
    const ac = makeAC();
    const results = ac.complete('/he');
    assert.ok(results.every(r => r.startsWith('/')));
  });

  it('should sort results: exact > prefix > contains', () => {
    const ac = new CommandAutoComplete();
    ac.registerCommands(['memory', 'memo', 'remote-memory']);
    const results = ac.complete('/memo');
    // Exact match first
    assert.equal(results[0], '/memo');
    // Prefix match second
    assert.equal(results[1], '/memory');
  });

  it('should find fuzzy/contains match', () => {
    const ac = makeAC();
    const results = ac.complete('/odel'); // matches 'model' (contains)
    assert.ok(results.includes('/model'));
  });

  it('should handle case-insensitive matching', () => {
    const ac = makeAC();
    const results = ac.complete('/HELP');
    assert.ok(results.includes('/help'));
  });

  it('should add a new command dynamically', () => {
    const ac = makeAC();
    ac.registerCommands(['ultraplan']);
    const results = ac.complete('/ultra');
    assert.ok(results.includes('/ultraplan'));
  });

  it('should return limited results when maxResults is set', () => {
    const ac = new CommandAutoComplete({ maxResults: 3 });
    ac.registerCommands(['alpha', 'beta', 'gamma', 'delta', 'epsilon']);
    const results = ac.complete('/');
    assert.ok(results.length <= 3);
  });
});
