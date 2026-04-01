/**
 * 测试：/env 命令 - 环境信息
 */
import * as assert from 'node:assert';
import * as os from 'node:os';

/** 收集环境信息（模拟 /env 命令逻辑） */
function collectEnvInfo(config: {
  model: string;
  cwd: string;
  permissionMode: string;
  baseUrl?: string;
  maxTurns: number;
  autoCompactThreshold: number;
  mcpServers: Record<string, unknown>;
}): Array<[string, string]> {
  const info: Array<[string, string]> = [];
  info.push(['Node.js', process.version]);
  info.push(['平台', `${os.platform()} ${os.arch()}`]);
  info.push(['OS', `${os.type()} ${os.release()}`]);
  info.push(['模型', config.model]);
  info.push(['工作目录', config.cwd]);
  info.push(['权限模式', config.permissionMode]);
  info.push(['最大轮次', String(config.maxTurns)]);
  info.push(['自动压缩阈值', config.autoCompactThreshold > 0 ? `${config.autoCompactThreshold.toLocaleString()} tokens` : '禁用']);
  if (config.baseUrl) info.push(['API Base URL', config.baseUrl]);
  info.push(['API Key', process.env['ANTHROPIC_API_KEY'] ? '已设置 (***' + process.env['ANTHROPIC_API_KEY']!.slice(-4) + ')' : '未设置']);
  const mcpCount = Object.keys(config.mcpServers).length;
  info.push(['MCP 服务器', mcpCount > 0 ? `${mcpCount} 个` : '无']);
  return info;
}

// --- 测试 1：基本信息 ---
function testBasicInfo() {
  const info = collectEnvInfo({
    model: 'claude-opus-4-6', cwd: '/tmp', permissionMode: 'default',
    maxTurns: 10, autoCompactThreshold: 80000, mcpServers: {},
  });
  const keys = info.map(i => i[0]);
  assert.ok(keys.includes('Node.js'));
  assert.ok(keys.includes('平台'));
  assert.ok(keys.includes('模型'));
  assert.ok(keys.includes('工作目录'));
  console.log('  ✓ 基本信息字段完整');
}

// --- 测试 2：模型显示 ---
function testModelDisplay() {
  const info = collectEnvInfo({
    model: 'claude-haiku-4-5', cwd: '/tmp', permissionMode: 'default',
    maxTurns: 10, autoCompactThreshold: 80000, mcpServers: {},
  });
  const model = info.find(i => i[0] === '模型');
  assert.strictEqual(model![1], 'claude-haiku-4-5');
  console.log('  ✓ 模型名称正确');
}

// --- 测试 3：MCP 服务器计数 ---
function testMcpCount() {
  const info = collectEnvInfo({
    model: 'claude-opus-4-6', cwd: '/tmp', permissionMode: 'default',
    maxTurns: 10, autoCompactThreshold: 80000,
    mcpServers: { server1: {}, server2: {} },
  });
  const mcp = info.find(i => i[0] === 'MCP 服务器');
  assert.strictEqual(mcp![1], '2 个');
  console.log('  ✓ MCP 服务器计数');
}

// --- 测试 4：API Base URL ---
function testBaseUrl() {
  const info = collectEnvInfo({
    model: 'claude-opus-4-6', cwd: '/tmp', permissionMode: 'default',
    maxTurns: 10, autoCompactThreshold: 80000, mcpServers: {},
    baseUrl: 'https://custom.api.com',
  });
  const url = info.find(i => i[0] === 'API Base URL');
  assert.strictEqual(url![1], 'https://custom.api.com');
  console.log('  ✓ 自定义 API Base URL');
}

// --- 测试 5：自动压缩禁用 ---
function testAutoCompactDisabled() {
  const info = collectEnvInfo({
    model: 'claude-opus-4-6', cwd: '/tmp', permissionMode: 'default',
    maxTurns: 10, autoCompactThreshold: 0, mcpServers: {},
  });
  const ac = info.find(i => i[0] === '自动压缩阈值');
  assert.strictEqual(ac![1], '禁用');
  console.log('  ✓ 自动压缩禁用显示');
}

// --- 测试 6：Node.js 版本格式 ---
function testNodeVersion() {
  const info = collectEnvInfo({
    model: 'claude-opus-4-6', cwd: '/tmp', permissionMode: 'default',
    maxTurns: 10, autoCompactThreshold: 80000, mcpServers: {},
  });
  const node = info.find(i => i[0] === 'Node.js');
  assert.ok(node![1].startsWith('v'), `期望以 v 开头: ${node![1]}`);
  console.log('  ✓ Node.js 版本格式正确');
}

console.log('\n=== /env 命令测试 ===');
testBasicInfo();
testModelDisplay();
testMcpCount();
testBaseUrl();
testAutoCompactDisabled();
testNodeVersion();
console.log('全部通过 ✓\n');
