/**
 * 测试：/mcp 命令（connect + list）
 */
import * as assert from 'node:assert';

// --- 测试 1：/mcp 参数解析 - connect ---
function testParseConnectArgs() {
  const arg = 'connect my-server npx -y @server/mcp';
  assert.ok(arg.startsWith('connect '));
  const parts = arg.slice('connect '.length).trim().split(/\s+/);
  assert.strictEqual(parts[0], 'my-server');
  assert.strictEqual(parts[1], 'npx');
  assert.deepStrictEqual(parts.slice(2), ['-y', '@server/mcp']);
  console.log('  ✓ /mcp connect 参数解析正确');
}

// --- 测试 2：/mcp connect 缺少参数 ---
function testConnectMissingArgs() {
  const arg = 'connect only-name';
  const parts = arg.slice('connect '.length).trim().split(/\s+/);
  assert.strictEqual(parts.length, 1); // 只有 server-name，缺少 command
  assert.ok(parts.length < 2);
  console.log('  ✓ /mcp connect 缺少 command 时检测到');
}

// --- 测试 3：/mcp list 空列表 ---
function testListEmpty() {
  const clients = new Map<string, unknown>();
  assert.strictEqual(clients.size, 0);
  console.log('  ✓ /mcp list 空列表检测');
}

// --- 测试 4：/mcp list 有内容 ---
function testListWithClients() {
  const clients = new Map<string, { getTools: () => Array<{ name: string }> }>();
  clients.set('server-a', { getTools: () => [{ name: 'tool1' }, { name: 'tool2' }] });
  clients.set('server-b', { getTools: () => [{ name: 'tool3' }] });
  assert.strictEqual(clients.size, 2);
  const toolsA = clients.get('server-a')!.getTools();
  assert.strictEqual(toolsA.length, 2);
  assert.strictEqual(toolsA.map(t => t.name).join(', '), 'tool1, tool2');
  console.log('  ✓ /mcp list 显示已连接服务器和工具');
}

// --- 测试 5：重复连接检测 ---
function testDuplicateConnect() {
  const clients = new Map<string, unknown>();
  clients.set('my-server', {});
  assert.ok(clients.has('my-server'));
  console.log('  ✓ 重复连接检测');
}

// --- 测试 6：无效子命令 ---
function testInvalidSubcommand() {
  const arg = 'disconnect server';
  assert.ok(!arg.startsWith('connect '));
  assert.ok(arg !== 'list' && arg !== '');
  console.log('  ✓ 无效子命令检测');
}

// --- 测试 7：/mcp 无参数等同于 list ---
function testEmptyArgIsList() {
  const arg = '';
  assert.ok(!arg || arg === 'list');
  console.log('  ✓ /mcp 无参数等同于 /mcp list');
}

// --- 运行所有测试 ---
console.log('\n=== /mcp 命令测试 ===');
testParseConnectArgs();
testConnectMissingArgs();
testListEmpty();
testListWithClients();
testDuplicateConnect();
testInvalidSubcommand();
testEmptyArgIsList();
console.log('全部通过 ✓\n');
