/**
 * TDD: SlashCommandRegistry - Slash 命令注册与分发中心
 *
 * 对应 Claude Code 的 commands/ 目录 - 统一管理所有 /command 命令
 *
 * 核心能力：
 * - 注册命令（名称、描述、别名、处理函数）
 * - 按名称查找命令
 * - 别名解析
 * - 列出所有已启用命令
 * - 分发执行
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  SlashCommandRegistry,
  type SlashCommandDef,
} from './slash_command_registry.js';

describe('SlashCommandRegistry', () => {
  function makeRegistry() {
    return new SlashCommandRegistry();
  }

  const helpCmd: SlashCommandDef = {
    name: 'help',
    description: 'Show help and available commands',
    aliases: [],
    isEnabled: () => true,
    execute: async (_args: string) => 'help output',
  };

  const clearCmd: SlashCommandDef = {
    name: 'clear',
    description: 'Clear conversation history',
    aliases: ['reset', 'new'],
    isEnabled: () => true,
    execute: async (_args: string) => 'cleared',
  };

  const compactCmd: SlashCommandDef = {
    name: 'compact',
    description: 'Compact conversation with summary',
    aliases: [],
    isEnabled: () => true,
    execute: async (args: string) => `compacted: ${args}`,
  };

  const disabledCmd: SlashCommandDef = {
    name: 'hidden',
    description: 'Hidden command',
    aliases: [],
    isEnabled: () => false,
    execute: async () => 'hidden',
  };

  it('should register and find command by name', () => {
    const registry = makeRegistry();
    registry.register(helpCmd);
    const found = registry.find('help');
    assert.ok(found);
    assert.equal(found.name, 'help');
  });

  it('should return null for unknown command', () => {
    const registry = makeRegistry();
    const found = registry.find('unknown');
    assert.equal(found, null);
  });

  it('should find command by alias', () => {
    const registry = makeRegistry();
    registry.register(clearCmd);
    const byReset = registry.find('reset');
    assert.ok(byReset);
    assert.equal(byReset.name, 'clear');

    const byNew = registry.find('new');
    assert.ok(byNew);
    assert.equal(byNew.name, 'clear');
  });

  it('should list only enabled commands', () => {
    const registry = makeRegistry();
    registry.register(helpCmd);
    registry.register(clearCmd);
    registry.register(disabledCmd);
    const enabled = registry.listEnabled();
    assert.equal(enabled.length, 2);
    assert.ok(enabled.every(c => c.isEnabled()));
  });

  it('should not find disabled command by name', () => {
    const registry = makeRegistry();
    registry.register(disabledCmd);
    const found = registry.find('hidden');
    assert.equal(found, null);
  });

  it('should execute command and return result', async () => {
    const registry = makeRegistry();
    registry.register(compactCmd);
    const result = await registry.execute('compact', 'summarize briefly');
    assert.equal(result, 'compacted: summarize briefly');
  });

  it('should throw on execute unknown command', async () => {
    const registry = makeRegistry();
    await assert.rejects(
      () => registry.execute('nonexistent', ''),
      /not found/i,
    );
  });

  it('should register multiple commands', () => {
    const registry = makeRegistry();
    registry.registerMany([helpCmd, clearCmd, compactCmd]);
    assert.ok(registry.find('help'));
    assert.ok(registry.find('clear'));
    assert.ok(registry.find('compact'));
  });

  it('should overwrite command on duplicate registration', () => {
    const registry = makeRegistry();
    registry.register(helpCmd);
    const updated: SlashCommandDef = {
      ...helpCmd,
      description: 'Updated help',
    };
    registry.register(updated);
    const found = registry.find('help');
    assert.equal(found?.description, 'Updated help');
  });

  it('should list all commands including disabled', () => {
    const registry = makeRegistry();
    registry.register(helpCmd);
    registry.register(disabledCmd);
    const all = registry.listAll();
    assert.equal(all.length, 2);
  });

  it('should execute via alias', async () => {
    const registry = makeRegistry();
    registry.register(clearCmd);
    const result = await registry.execute('reset', '');
    assert.equal(result, 'cleared');
  });
});
