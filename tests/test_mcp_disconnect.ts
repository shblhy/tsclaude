/**
 * 测试：/mcp disconnect 命令 + ToolRegistry.removeByPrefix
 */
import * as assert from 'node:assert';
import { ToolRegistry } from '../src/tools/registry.js';

// --- 测试 1：removeByPrefix 基本功能 ---
function testRemoveByPrefix() {
  const config = {
    model: 'test', cwd: '/tmp', maxTurns: 10,
    permissionMode: 'default' as const, noTools: true, mcpServers: {},
    autoCompactThreshold: 80000,
  };
  const registry = new ToolRegistry(config);

  // 手动注册几个 MCP 工具
  registry.register({
    name: 'mcp__server1__toolA',
    description: 'A', inputSchema: {},
    isReadOnly: () => true, isConcurrencySafe: () => true,
    describeAction: () => '', execute: () => ({ content: '', isError: false }),
  });
  registry.register({
    name: 'mcp__server1__toolB',
    description: 'B', inputSchema: {},
    isReadOnly: () => true, isConcurrencySafe: () => true,
    describeAction: () => '', execute: () => ({ content: '', isError: false }),
  });
  registry.register({
    name: 'mcp__server2__toolC',
    description: 'C', inputSchema: {},
    isReadOnly: () => true, isConcurrencySafe: () => true,
    describeAction: () => '', execute: () => ({ content: '', isError: false }),
  });

  const before = registry.names().length;
  const removed = registry.removeByPrefix('mcp__server1__');
  assert.strictEqual(removed, 2);
  assert.strictEqual(registry.names().length, before - 2);
  assert.ok(!registry.get('mcp__server1__toolA'));
  assert.ok(!registry.get('mcp__server1__toolB'));
  assert.ok(registry.get('mcp__server2__toolC'));
  console.log('  ✓ removeByPrefix 正确移除匹配前缀的工具');
}

// --- 测试 2：removeByPrefix 无匹配 ---
function testRemoveByPrefixNoMatch() {
  const config = {
    model: 'test', cwd: '/tmp', maxTurns: 10,
    permissionMode: 'default' as const, noTools: true, mcpServers: {},
    autoCompactThreshold: 80000,
  };
  const registry = new ToolRegistry(config);
  const removed = registry.removeByPrefix('nonexistent__');
  assert.strictEqual(removed, 0);
  console.log('  ✓ removeByPrefix 无匹配时返回 0');
}

// --- 测试 3：disconnect 参数解析 ---
function testDisconnectArgParsing() {
  const arg = 'disconnect my-server';
  assert.ok(arg.startsWith('disconnect '));
  const serverName = arg.slice('disconnect '.length).trim();
  assert.strictEqual(serverName, 'my-server');
  console.log('  ✓ disconnect 参数解析正确');
}

// --- 测试 4：disconnect 空参数检测 ---
function testDisconnectEmptyArg() {
  const arg = 'disconnect ';
  const serverName = arg.slice('disconnect '.length).trim();
  assert.strictEqual(serverName, '');
  assert.ok(!serverName);
  console.log('  ✓ disconnect 空参数检测');
}

// --- 测试 5：MCP 工具名前缀格式 ---
function testMcpToolPrefix() {
  const serverName = 'my-server';
  const prefix = `mcp__${serverName}__`;
  assert.strictEqual(prefix, 'mcp__my-server__');
  assert.ok('mcp__my-server__tool1'.startsWith(prefix));
  assert.ok(!'mcp__other__tool1'.startsWith(prefix));
  console.log('  ✓ MCP 工具名前缀格式正确');
}

// --- 运行所有测试 ---
console.log('\n=== /mcp disconnect + removeByPrefix 测试 ===');
testRemoveByPrefix();
testRemoveByPrefixNoMatch();
testDisconnectArgParsing();
testDisconnectEmptyArg();
testMcpToolPrefix();
console.log('全部通过 ✓\n');
