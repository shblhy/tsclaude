/**
 * 测试 /permissions 命令 - 权限管理
 *
 * 对应 Claude Code 的 src/commands/permissions/
 * 运行时查看/管理工具权限规则
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

// ── 测试辅助 ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond: boolean, msg: string) {
  if (cond) { passed++; }
  else { failed++; console.error(`  FAIL: ${msg}`); }
}

// ── 测试用临时目录 ──────────────────────────────────────────
const tmpDir = path.join(os.tmpdir(), `tsclaude-perm-test-${Date.now()}`);
const settingsPath = path.join(tmpDir, 'settings.json');

function setup() {
  fs.mkdirSync(tmpDir, { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify({
    permissions: {
      allow: ['Bash(git *)'],
      deny: ['Bash(rm -rf *)'],
    },
  }));
}

function cleanup() {
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
}

// ── 导入模块 ────────────────────────────────────────────────
async function runTests() {
  const { PermissionManager } = await import('../src/services/permission_manager.js');

  setup();

  // === Test 1: 加载现有规则 ===
  console.log('Test 1: 加载现有规则');
  const mgr = new PermissionManager(settingsPath);
  const rules = mgr.getRules();
  assert(rules.allow.length === 1, '应有 1 条 allow 规则');
  assert(rules.deny.length === 1, '应有 1 条 deny 规则');
  assert(rules.allow[0] === 'Bash(git *)', 'allow 规则内容正确');
  assert(rules.deny[0] === 'Bash(rm -rf *)', 'deny 规则内容正确');

  // === Test 2: 添加 allow 规则 ===
  console.log('Test 2: 添加 allow 规则');
  const added = mgr.addRule('allow', 'Read');
  assert(added === true, '添加成功');
  assert(mgr.getRules().allow.includes('Read'), '规则列表包含新规则');

  // === Test 3: 添加重复规则 ===
  console.log('Test 3: 添加重复规则');
  const dup = mgr.addRule('allow', 'Read');
  assert(dup === false, '重复规则不应被添加');
  assert(mgr.getRules().allow.filter(r => r === 'Read').length === 1, '不应有重复');

  // === Test 4: 添加 deny 规则 ===
  console.log('Test 4: 添加 deny 规则');
  mgr.addRule('deny', 'Write(/etc/*)');
  assert(mgr.getRules().deny.includes('Write(/etc/*)'), 'deny 规则已添加');

  // === Test 5: 删除规则 ===
  console.log('Test 5: 删除规则');
  const removed = mgr.removeRule('Bash(git *)');
  assert(removed === true, '删除成功');
  assert(!mgr.getRules().allow.includes('Bash(git *)'), '规则已被删除');

  // === Test 6: 删除不存在的规则 ===
  console.log('Test 6: 删除不存在的规则');
  const notFound = mgr.removeRule('NonExistent');
  assert(notFound === false, '删除不存在的规则返回 false');

  // === Test 7: 持久化到文件 ===
  console.log('Test 7: 持久化到文件');
  mgr.save();
  const saved = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
  assert(Array.isArray(saved.permissions?.allow), '保存后 allow 是数组');
  assert(Array.isArray(saved.permissions?.deny), '保存后 deny 是数组');
  assert(saved.permissions.allow.includes('Read'), '保存的 allow 包含 Read');
  assert(saved.permissions.deny.includes('Write(/etc/*)'), '保存的 deny 包含 Write 规则');

  // === Test 8: 重新加载验证持久化 ===
  console.log('Test 8: 重新加载验证持久化');
  const mgr2 = new PermissionManager(settingsPath);
  assert(mgr2.getRules().allow.includes('Read'), '重新加载后 allow 规则正确');

  // === Test 9: 重置所有规则 ===
  console.log('Test 9: 重置所有规则');
  mgr.reset();
  assert(mgr.getRules().allow.length === 0, '重置后 allow 为空');
  assert(mgr.getRules().deny.length === 0, '重置后 deny 为空');

  // === Test 10: 从不存在的文件加载 ===
  console.log('Test 10: 从不存在的文件加载');
  const mgr3 = new PermissionManager('/nonexistent/path/settings.json');
  assert(mgr3.getRules().allow.length === 0, '不存在的文件 allow 为空');
  assert(mgr3.getRules().deny.length === 0, '不存在的文件 deny 为空');

  // === Test 11: 格式化摘要输出 ===
  console.log('Test 11: 格式化摘要输出');
  const mgr4 = new PermissionManager(settingsPath);
  mgr4.addRule('allow', 'Bash(git *)');
  mgr4.addRule('allow', 'Read');
  mgr4.addRule('deny', 'Bash(rm -rf *)');
  const summary = mgr4.formatSummary('default');
  assert(summary.includes('default'), '摘要包含权限模式');
  assert(summary.includes('Bash(git *)'), '摘要包含 allow 规则');
  assert(summary.includes('Bash(rm -rf *)'), '摘要包含 deny 规则');

  // === Test 12: 空规则时的摘要 ===
  console.log('Test 12: 空规则时的摘要');
  const mgr5 = new PermissionManager('/nonexistent/settings.json');
  const emptySummary = mgr5.formatSummary('bypassPermissions');
  assert(emptySummary.includes('bypassPermissions'), '空规则摘要包含模式');
  assert(emptySummary.includes('无'), '空规则摘要包含"无"');

  // === Test 13: 保留其他配置字段 ===
  console.log('Test 13: 保留其他配置字段');
  fs.writeFileSync(settingsPath, JSON.stringify({
    model: 'claude-sonnet-4-6',
    permissions: { allow: ['Bash(git *)'], deny: [] },
    mcpServers: { test: { command: 'test' } },
  }));
  const mgr6 = new PermissionManager(settingsPath);
  mgr6.addRule('allow', 'Read');
  mgr6.save();
  const preserved = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
  assert(preserved.model === 'claude-sonnet-4-6', '保存后 model 字段被保留');
  assert(preserved.mcpServers?.test?.command === 'test', '保存后 mcpServers 被保留');

  cleanup();

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  cleanup();
  process.exit(1);
});
