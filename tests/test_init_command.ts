/**
 * 测试：/init 命令 - 项目初始化
 *
 * 对应 Claude Code 的 /init 命令
 * 在当前项目目录创建 .tsclaude/settings.json 和 CLAUDE.md
 *
 * 运行方式：npx tsx tests/test_init_command.ts
 */
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { initProject } from '../src/infra/init.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-init-test-'));

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 首次初始化创建文件
// ============================================================
{
  const dir = join(tmpDir, 'project1');
  const result = initProject(dir);
  test('返回成功', result.success === true);
  test('settings.json 已创建', existsSync(join(dir, '.tsclaude', 'settings.json')));
  test('CLAUDE.md 已创建', existsSync(join(dir, 'CLAUDE.md')));
}

// ============================================================
// Test 2: settings.json 内容有效
// ============================================================
{
  const dir = join(tmpDir, 'project2');
  initProject(dir);
  const content = readFileSync(join(dir, '.tsclaude', 'settings.json'), 'utf-8');
  const json = JSON.parse(content);
  test('settings 有 permissions', 'permissions' in json);
  test('settings 有 mcpServers', 'mcpServers' in json);
  test('permissions 有 allow', Array.isArray(json.permissions.allow));
  test('permissions 有 deny', Array.isArray(json.permissions.deny));
}

// ============================================================
// Test 3: CLAUDE.md 内容有效
// ============================================================
{
  const dir = join(tmpDir, 'project3');
  initProject(dir);
  const content = readFileSync(join(dir, 'CLAUDE.md'), 'utf-8');
  test('CLAUDE.md 非空', content.length > 0);
  test('CLAUDE.md 包含标题', content.includes('CLAUDE.md'));
}

// ============================================================
// Test 4: 不覆盖已存在的文件
// ============================================================
{
  const dir = join(tmpDir, 'project4');
  initProject(dir);
  // 修改 CLAUDE.md
  const { writeFileSync } = require('node:fs');
  writeFileSync(join(dir, 'CLAUDE.md'), '# Custom Content\n');

  const result = initProject(dir);
  test('第二次返回跳过', result.skippedFiles!.length > 0);

  const content = readFileSync(join(dir, 'CLAUDE.md'), 'utf-8');
  test('CLAUDE.md 未被覆盖', content.includes('Custom Content'));
}

// ============================================================
// Test 5: createdFiles 列表正确
// ============================================================
{
  const dir = join(tmpDir, 'project5');
  const result = initProject(dir);
  test('createdFiles 包含 settings.json', result.createdFiles.some(f => f.includes('settings.json')));
  test('createdFiles 包含 CLAUDE.md', result.createdFiles.some(f => f.includes('CLAUDE.md')));
}

// ============================================================
// 清理 & 汇总
// ============================================================
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n/init command tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
