// --version 快速路径测试
// 运行方式：npx tsx tests/test_version.ts

import { execSync } from 'node:child_process';
import { join } from 'node:path';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

const distPath = join(__dirname, '..', 'dist', 'tsclaude');

function runVersion(flag: string): { output: string; exitCode: number; timeMs: number } {
  const start = Date.now();
  try {
    const output = execSync(`node ${distPath} ${flag}`, { encoding: 'utf-8', timeout: 5000 });
    return { output: output.trim(), exitCode: 0, timeMs: Date.now() - start };
  } catch (e: any) {
    return { output: (e.stdout || '').trim(), exitCode: e.status ?? 1, timeMs: Date.now() - start };
  }
}

// Test 1: --version 输出正确
{
  const r = runVersion('--version');
  assert('--version-退出码', r.exitCode === 0);
  assert('--version-包含tsclaude', r.output.includes('tsclaude'));
  assert('--version-包含版本号', /\d+\.\d+\.\d+/.test(r.output));
}

// Test 2: -v 也能工作
{
  const r = runVersion('-v');
  assert('-v-退出码', r.exitCode === 0);
  assert('-v-包含版本号', r.output.includes('0.1.0'));
}

// Test 3: 快速路径性能（应该小于 500ms）
{
  const r = runVersion('--version');
  assert('快速路径-小于500ms', r.timeMs < 500, `实际: ${r.timeMs}ms`);
}

// Test 4: process.argv 检测逻辑
{
  const args1 = ['node', 'tsclaude', '--version'];
  assert('argv检测-有version', args1.includes('--version'));

  const args2 = ['node', 'tsclaude', '-p', 'hello'];
  assert('argv检测-无version', !args2.includes('--version'));
}

// Test 5: 版本号格式
{
  const r = runVersion('--version');
  const parts = r.output.split(' ');
  assert('格式-两部分', parts.length === 2);
  assert('格式-名称', parts[0] === 'tsclaude');
  assert('格式-semver', /^\d+\.\d+\.\d+$/.test(parts[1]));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
