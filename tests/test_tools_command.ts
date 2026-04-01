/**
 * 测试：/tools 命令 + ToolRegistry.list()
 */
import * as assert from 'node:assert';
import { ToolRegistry } from '../src/tools/registry.js';

// --- 测试 1：list() 返回内置工具 ---
function testListBuiltinTools() {
  const config = {
    model: 'test', cwd: '/tmp', maxTurns: 10,
    permissionMode: 'default' as const, noTools: false, mcpServers: {},
    autoCompactThreshold: 80000,
  };
  const registry = new ToolRegistry(config);
  const tools = registry.list();
  assert.ok(tools.length >= 9); // 5 只读 + 4 写操作
  console.log(`  ✓ list() 返回 ${tools.length} 个内置工具`);
}

// --- 测试 2：list() 包含正确字段 ---
function testListFields() {
  const config = {
    model: 'test', cwd: '/tmp', maxTurns: 10,
    permissionMode: 'default' as const, noTools: false, mcpServers: {},
    autoCompactThreshold: 80000,
  };
  const registry = new ToolRegistry(config);
  const tools = registry.list();
  for (const t of tools) {
    assert.ok(typeof t.name === 'string');
    assert.ok(typeof t.description === 'string');
    assert.ok(typeof t.readOnly === 'boolean');
    assert.ok(typeof t.mcp === 'boolean');
  }
  console.log('  ✓ list() 每个工具包含 name/description/readOnly/mcp 字段');
}

// --- 测试 3：只读工具标记正确 ---
function testReadOnlyFlag() {
  const config = {
    model: 'test', cwd: '/tmp', maxTurns: 10,
    permissionMode: 'default' as const, noTools: false, mcpServers: {},
    autoCompactThreshold: 80000,
  };
  const registry = new ToolRegistry(config);
  const tools = registry.list();
  const readTool = tools.find(t => t.name === 'Read');
  assert.ok(readTool);
  assert.strictEqual(readTool.readOnly, true);
  const bashTool = tools.find(t => t.name === 'Bash');
  assert.ok(bashTool);
  assert.strictEqual(bashTool.readOnly, false);
  console.log('  ✓ readOnly 标记正确（Read=true, Bash=false）');
}

// --- 测试 4：MCP 工具标记 ---
function testMcpFlag() {
  const config = {
    model: 'test', cwd: '/tmp', maxTurns: 10,
    permissionMode: 'default' as const, noTools: true, mcpServers: {},
    autoCompactThreshold: 80000,
  };
  const registry = new ToolRegistry(config);
  registry.register({
    name: 'mcp__test__hello',
    description: 'Test MCP tool', inputSchema: {},
    isReadOnly: () => false, isConcurrencySafe: () => false,
    describeAction: () => '', execute: () => ({ content: '', isError: false }),
  });
  const tools = registry.list();
  const mcpTool = tools.find(t => t.name === 'mcp__test__hello');
  assert.ok(mcpTool);
  assert.strictEqual(mcpTool.mcp, true);
  console.log('  ✓ MCP 工具 mcp 标记为 true');
}

// --- 测试 5：noTools 模式只有只读工具 ---
function testNoToolsMode() {
  const config = {
    model: 'test', cwd: '/tmp', maxTurns: 10,
    permissionMode: 'default' as const, noTools: true, mcpServers: {},
    autoCompactThreshold: 80000,
  };
  const registry = new ToolRegistry(config);
  const tools = registry.list();
  assert.ok(tools.every(t => t.readOnly));
  assert.strictEqual(tools.length, 6); // Read, Glob, Grep, WebFetch, ListFiles, GetEnv
  console.log('  ✓ noTools 模式下只有 6 个只读工具');
}

// --- 运行所有测试 ---
console.log('\n=== /tools 命令测试 ===');
testListBuiltinTools();
testListFields();
testReadOnlyFlag();
testMcpFlag();
testNoToolsMode();
console.log('全部通过 ✓\n');
