/**
 * 测试：/doctor 命令 - 安装诊断
 *
 * 对应 Claude Code 的 /doctor 命令
 * 检查安装状态、配置文件、工具可用性等
 *
 * 运行方式：npx tsx tests/test_doctor.ts
 */
import { mkdtempSync, rmSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runDiagnostic, type DiagnosticResult, type CheckResult } from '../src/services/doctor.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-doctor-test-'));

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 基本结构
// ============================================================
{
  const dir = join(tmpDir, 'empty');
  mkdirSync(dir, { recursive: true });
  const result = runDiagnostic(dir);
  test('返回 DiagnosticResult 对象', typeof result === 'object');
  test('有 checks 数组', Array.isArray(result.checks));
  test('有 summary', typeof result.summary === 'object');
  test('summary 有 total', typeof result.summary.total === 'number');
  test('summary 有 pass', typeof result.summary.pass === 'number');
  test('summary 有 warn', typeof result.summary.warn === 'number');
  test('summary 有 fail', typeof result.summary.fail === 'number');
  test('checks 非空', result.checks.length > 0);
}

// ============================================================
// Test 2: CheckResult 结构
// ============================================================
{
  const dir = join(tmpDir, 'check-struct');
  mkdirSync(dir, { recursive: true });
  const result = runDiagnostic(dir);
  const check = result.checks[0];
  test('check 有 name', typeof check.name === 'string');
  test('check 有 status', ['pass', 'warn', 'fail', 'info'].includes(check.status));
  test('check 有 message', typeof check.message === 'string');
}

// ============================================================
// Test 3: 版本检查（始终存在）
// ============================================================
{
  const dir = join(tmpDir, 'version');
  mkdirSync(dir, { recursive: true });
  const result = runDiagnostic(dir);
  const versionCheck = result.checks.find(c => c.name === '版本');
  test('有版本检查', versionCheck !== undefined);
  test('版本检查通过', versionCheck?.status === 'info');
  test('版本信息包含版本号', /\d+\.\d+\.\d+/.test(versionCheck?.message ?? ''));
}

// ============================================================
// Test 4: Node.js 版本检查
// ============================================================
{
  const dir = join(tmpDir, 'node');
  mkdirSync(dir, { recursive: true });
  const result = runDiagnostic(dir);
  const nodeCheck = result.checks.find(c => c.name === 'Node.js');
  test('有 Node.js 检查', nodeCheck !== undefined);
  test('Node.js 信息包含版本', nodeCheck?.message.includes(process.version) ?? false);
}

// ============================================================
// Test 5: API Key 检查
// ============================================================
{
  const dir = join(tmpDir, 'apikey');
  mkdirSync(dir, { recursive: true });
  // 保存并清除 API key
  const saved = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  const result = runDiagnostic(dir);
  const keyCheck = result.checks.find(c => c.name === 'API Key');
  test('有 API Key 检查', keyCheck !== undefined);
  test('无 key 时警告', keyCheck?.status === 'warn' || keyCheck?.status === 'fail');
  // 恢复
  if (saved) process.env.ANTHROPIC_API_KEY = saved;
}

// ============================================================
// Test 6: 有 API Key 时通过
// ============================================================
{
  const dir = join(tmpDir, 'apikey-ok');
  mkdirSync(dir, { recursive: true });
  const saved = process.env.ANTHROPIC_API_KEY;
  process.env.ANTHROPIC_API_KEY = 'sk-ant-test-key';
  const result = runDiagnostic(dir);
  const keyCheck = result.checks.find(c => c.name === 'API Key');
  test('有 key 时通过', keyCheck?.status === 'pass');
  // 恢复
  if (saved) process.env.ANTHROPIC_API_KEY = saved;
  else delete process.env.ANTHROPIC_API_KEY;
}

// ============================================================
// Test 7: 项目配置文件检查
// ============================================================
{
  const dir = join(tmpDir, 'proj-config');
  mkdirSync(join(dir, '.tsclaude'), { recursive: true });
  writeFileSync(join(dir, '.tsclaude', 'settings.json'), '{"model":"test"}');
  const result = runDiagnostic(dir);
  const cfgCheck = result.checks.find(c => c.name === '项目配置');
  test('有项目配置检查', cfgCheck !== undefined);
  test('有配置文件时通过', cfgCheck?.status === 'pass');
}

// ============================================================
// Test 8: 无项目配置时提示
// ============================================================
{
  const dir = join(tmpDir, 'no-proj-config');
  mkdirSync(dir, { recursive: true });
  const result = runDiagnostic(dir);
  const cfgCheck = result.checks.find(c => c.name === '项目配置');
  test('无配置文件时提示', cfgCheck?.status === 'info');
}

// ============================================================
// Test 9: CLAUDE.md 检查
// ============================================================
{
  const dir = join(tmpDir, 'claudemd');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'CLAUDE.md'), '# CLAUDE.md');
  const result = runDiagnostic(dir);
  const mdCheck = result.checks.find(c => c.name === 'CLAUDE.md');
  test('有 CLAUDE.md 检查', mdCheck !== undefined);
  test('有 CLAUDE.md 时通过', mdCheck?.status === 'pass');
}

// ============================================================
// Test 10: 配置文件 JSON 格式错误
// ============================================================
{
  const dir = join(tmpDir, 'bad-json');
  mkdirSync(join(dir, '.tsclaude'), { recursive: true });
  writeFileSync(join(dir, '.tsclaude', 'settings.json'), '{invalid json}');
  const result = runDiagnostic(dir);
  const cfgCheck = result.checks.find(c => c.name === '项目配置');
  test('JSON 格式错误时警告', cfgCheck?.status === 'warn');
}

// ============================================================
// Test 11: MCP 服务器配置检查
// ============================================================
{
  const dir = join(tmpDir, 'mcp');
  mkdirSync(join(dir, '.tsclaude'), { recursive: true });
  writeFileSync(join(dir, '.tsclaude', 'settings.json'), JSON.stringify({
    mcpServers: {
      'test-server': { command: 'node', args: ['server.js'] },
    },
  }));
  const result = runDiagnostic(dir);
  const mcpCheck = result.checks.find(c => c.name === 'MCP 服务器');
  test('有 MCP 检查', mcpCheck !== undefined);
  test('MCP 信息包含服务器名', mcpCheck?.message.includes('test-server') ?? false);
}

// ============================================================
// Test 12: summary 计数正确
// ============================================================
{
  const dir = join(tmpDir, 'summary');
  mkdirSync(dir, { recursive: true });
  const result = runDiagnostic(dir);
  const computed = result.checks.reduce((acc, c) => {
    if (c.status === 'pass') acc.pass++;
    else if (c.status === 'warn') acc.warn++;
    else if (c.status === 'fail') acc.fail++;
    acc.total++;
    return acc;
  }, { total: 0, pass: 0, warn: 0, fail: 0 });
  test('summary.total 正确', result.summary.total === computed.total);
  test('summary.pass 正确', result.summary.pass === computed.pass);
  test('summary.warn 正确', result.summary.warn === computed.warn);
  test('summary.fail 正确', result.summary.fail === computed.fail);
}

// ============================================================
// Test 13: 工作目录信息
// ============================================================
{
  const dir = join(tmpDir, 'cwd');
  mkdirSync(dir, { recursive: true });
  const result = runDiagnostic(dir);
  const cwdCheck = result.checks.find(c => c.name === '工作目录');
  test('有工作目录检查', cwdCheck !== undefined);
  test('工作目录包含路径', cwdCheck?.message.includes(dir) ?? false);
}

// ============================================================
// Test 14: 工具可用性检查
// ============================================================
{
  const dir = join(tmpDir, 'tools');
  mkdirSync(dir, { recursive: true });
  const result = runDiagnostic(dir);
  const toolsCheck = result.checks.find(c => c.name === '工具');
  test('有工具检查', toolsCheck !== undefined);
  test('工具检查有内容', (toolsCheck?.message.length ?? 0) > 0);
}

// ============================================================
// Test 15: formatDiagnostic 输出格式
// ============================================================
{
  const { formatDiagnostic } = await import('../src/services/doctor.js');
  const dir = join(tmpDir, 'format');
  mkdirSync(dir, { recursive: true });
  const result = runDiagnostic(dir);
  const output = formatDiagnostic(result);
  test('formatDiagnostic 返回字符串', typeof output === 'string');
  test('输出包含诊断标题', output.includes('诊断'));
  test('输出包含统计', output.includes('通过') || output.includes('pass'));
}

// ============================================================
// 清理 & 汇总
// ============================================================
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n/doctor tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
