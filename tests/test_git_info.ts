// 系统提示 Git 信息增强测试
// 运行方式：npx tsx tests/test_git_info.ts

import { collectEnvInfo } from '../src/services/env_info.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 在 tsclaude 项目目录下运行，应该是 git 仓库
const cwd = process.cwd();
const info = collectEnvInfo(cwd);

// Test 1: 基础环境信息
{
  assert('包含Platform', info.includes('Platform:'));
  assert('包含Shell', info.includes('Shell:'));
  assert('包含CWD', info.includes('CWD:'));
  assert('包含Date', info.includes('Date:'));
}

// Test 2: Git 分支
{
  assert('包含Git branch', info.includes('Git branch:'));
  assert('包含Git repo', info.includes('Git repo: yes'));
}

// Test 3: Git 用户
{
  assert('包含Git user', info.includes('Git user:'));
}

// Test 4: 最近 commit
{
  assert('包含Recent commits', info.includes('Recent commits:'));
}

// Test 5: Git status
{
  assert('包含Git status', info.includes('Git status:'));
}

// Test 6: 非 git 目录
{
  const tmpInfo = collectEnvInfo('/tmp');
  assert('非git-无分支', !tmpInfo.includes('Git branch:'));
  assert('非git-有Platform', tmpInfo.includes('Platform:'));
}

// Test 7: 信息格式（每行 key: value）
{
  const lines = info.split('\n');
  assert('多行信息', lines.length > 5);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
