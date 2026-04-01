// alwaysAllow/alwaysDeny 权限规则测试
// 运行方式：npx tsx tests/test_permission_rules.ts

import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadPermissionRules, matchesRule } from '../src/tools/permission_rules.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-perm-test-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: matchesRule 基础匹配
{
  assert('完全匹配-Bash', matchesRule('Bash', {}, 'Bash'));
  assert('完全匹配-Read', matchesRule('Read', {}, 'Read'));
  assert('不匹配', !matchesRule('Bash', {}, 'Write'));
}

// Test 2: matchesRule 带参数通配
{
  assert('参数通配-git', matchesRule('Bash', { command: 'git log' }, 'Bash(git *)'));
  assert('参数通配-git log', matchesRule('Bash', { command: 'git log --oneline' }, 'Bash(git log:*)'));
  assert('参数通配-不匹配', !matchesRule('Bash', { command: 'rm -rf /' }, 'Bash(git *)'));
}

// Test 3: matchesRule 通配符
{
  assert('星号通配-全匹配', matchesRule('Bash', { command: 'anything' }, 'Bash(*)'));
  assert('星号通配-Read', matchesRule('Read', { file_path: '/a/b' }, 'Read(*)'));
}

// Test 4: 从文件加载规则
{
  const fp = join(tmpDir, 'settings.json');
  writeFileSync(fp, JSON.stringify({
    permissions: {
      allow: ['Bash(git *)', 'Read'],
      deny:  ['Bash(rm *)'],
    },
  }));
  const rules = loadPermissionRules(fp);
  assert('加载-allow长度', rules.allow.length === 2);
  assert('加载-deny长度', rules.deny.length === 1);
  assert('加载-allow内容', rules.allow[0] === 'Bash(git *)');
}

// Test 5: 文件不存在返回空规则
{
  const rules = loadPermissionRules(join(tmpDir, 'nope.json'));
  assert('不存在-allow为空', rules.allow.length === 0);
  assert('不存在-deny为空', rules.deny.length === 0);
}

// Test 6: 非法 JSON 返回空规则
{
  const fp = join(tmpDir, 'bad.json');
  writeFileSync(fp, 'not json');
  const rules = loadPermissionRules(fp);
  assert('非法JSON-allow为空', rules.allow.length === 0);
}

// Cleanup
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
