/**
 * TDD: CommandSuggester - 根据错误信息推荐相关修复命令
 *
 * 测试覆盖：
 * 1. command not found 错误 → 建议安装命令
 * 2. permission denied → 建议 chmod/sudo
 * 3. file not found → 建议 ls/find
 * 4. port in use → 建议 lsof/kill
 * 5. npm/node version 错误 → 建议 nvm/版本切换
 * 6. git 冲突 → 建议 git merge/rebase
 * 7. 无匹配时返回空数组
 * 8. 建议按置信度排序
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CommandSuggester,
  suggestCommands,
  CommandSuggestion,
} from './command_suggester.js';

// ──────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────

describe('CommandSuggester', () => {
  it('returns empty array for unrecognized error', () => {
    const suggestions = suggestCommands('some random error message');
    assert.deepEqual(suggestions, []);
  });

  it('suggests install command for "command not found"', () => {
    const suggestions = suggestCommands('bash: git: command not found');
    assert.ok(suggestions.length > 0);
    assert.ok(suggestions.some(s => s.command.includes('install') || s.command.includes('brew') || s.command.includes('apt')));
  });

  it('suggests chmod or sudo for permission denied', () => {
    const suggestions = suggestCommands('Permission denied: /usr/local/bin/myapp');
    assert.ok(suggestions.length > 0);
    assert.ok(suggestions.some(s => s.command.includes('chmod') || s.command.includes('sudo') || s.command.includes('chown')));
  });

  it('suggests ls for no such file or directory', () => {
    const suggestions = suggestCommands('No such file or directory: config.json');
    assert.ok(suggestions.length > 0);
    assert.ok(suggestions.some(s => s.command.includes('ls') || s.command.includes('find')));
  });

  it('suggests lsof for address already in use', () => {
    const suggestions = suggestCommands('Error: listen EADDRINUSE: address already in use :::3000');
    assert.ok(suggestions.length > 0);
    assert.ok(suggestions.some(s => s.command.includes('lsof') || s.command.includes('kill') || s.command.includes('3000')));
  });

  it('suggests nvm for node version mismatch', () => {
    const suggestions = suggestCommands('error: engine "node" is incompatible with this module, expected ">=18"');
    assert.ok(suggestions.length > 0);
    assert.ok(suggestions.some(s => s.command.includes('nvm') || s.command.includes('node')));
  });

  it('suggests git commands for merge conflict', () => {
    const suggestions = suggestCommands('CONFLICT (content): Merge conflict in package.json');
    assert.ok(suggestions.length > 0);
    assert.ok(suggestions.some(s => s.command.includes('git')));
  });

  it('suggestions have description field', () => {
    const suggestions = suggestCommands('bash: python3: command not found');
    assert.ok(suggestions.length > 0);
    assert.ok(suggestions[0].description.length > 0);
  });

  it('suggestions are sorted by confidence descending', () => {
    const suggestions = suggestCommands('Permission denied');
    if (suggestions.length >= 2) {
      assert.ok(suggestions[0].confidence >= suggestions[1].confidence);
    }
  });

  it('CommandSuggester class suggest() matches suggestCommands()', () => {
    const suggester = new CommandSuggester();
    const error = 'bash: npm: command not found';
    assert.deepEqual(suggester.suggest(error), suggestCommands(error));
  });

  it('suggests pip/conda for python module not found', () => {
    const suggestions = suggestCommands("ModuleNotFoundError: No module named 'requests'");
    assert.ok(suggestions.length > 0);
    assert.ok(suggestions.some(s => s.command.includes('pip') || s.command.includes('conda')));
  });
});
