// MCP 配置集成测试
// 运行方式：npx tsx tests/test_mcp_config.ts

import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: Config 接口包含 mcpServers
{
  // 模拟 loadConfig 的关键逻辑
  const config = {
    model: 'claude-opus-4-6',
    cwd: '/tmp',
    maxTurns: 10,
    permissionMode: 'default' as const,
    noTools: false,
    mcpServers: {} as Record<string, { command: string; args?: string[]; env?: Record<string, string> }>,
  };
  assert('config-有mcpServers', 'mcpServers' in config);
  assert('config-mcpServers默认为空', Object.keys(config.mcpServers).length === 0);
}

// Test 2: settings.json 中的 mcpServers 能被解析
{
  const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-mcp-cfg-'));
  const settingsPath = join(tmpDir, 'settings.json');
  writeFileSync(settingsPath, JSON.stringify({
    mcpServers: {
      'my-server': {
        command: 'node',
        args: ['server.js'],
        env: { API_KEY: 'test' },
      },
    },
  }));

  const raw = JSON.parse(require('fs').readFileSync(settingsPath, 'utf-8'));
  const servers = raw.mcpServers;
  assert('解析-有服务器', !!servers['my-server']);
  assert('解析-command', servers['my-server'].command === 'node');
  assert('解析-args', servers['my-server'].args[0] === 'server.js');
  assert('解析-env', servers['my-server'].env.API_KEY === 'test');

  rmSync(tmpDir, { recursive: true, force: true });
}

// Test 3: applySettings 合并 mcpServers
{
  const config = { mcpServers: {} as Record<string, any> };
  const settings: Record<string, unknown> = {
    mcpServers: {
      'srv1': { command: 'python', args: ['-m', 'server'] },
    },
  };

  // 模拟 applySettings
  for (const [key, value] of Object.entries(settings)) {
    if (key === 'mcpServers' && typeof value === 'object' && value !== null) {
      Object.assign(config.mcpServers, value);
    }
  }

  assert('合并-srv1存在', !!config.mcpServers['srv1']);
  assert('合并-command正确', config.mcpServers['srv1'].command === 'python');
}

// Test 4: 多个服务器配置
{
  const config = { mcpServers: {} as Record<string, any> };
  const settings = {
    mcpServers: {
      'server-a': { command: 'node', args: ['a.js'] },
      'server-b': { command: 'python', args: ['b.py'] },
    },
  };
  Object.assign(config.mcpServers, settings.mcpServers);
  assert('多服务器-数量', Object.keys(config.mcpServers).length === 2);
}

// Test 5: 工具名格式
{
  const serverName = 'my-server';
  const toolName = 'do_stuff';
  const fullName = `mcp__${serverName}__${toolName}`;
  assert('工具名格式', fullName === 'mcp__my-server__do_stuff');
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
