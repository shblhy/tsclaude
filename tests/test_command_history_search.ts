/**
 * 测试：command_history_search - 命令历史搜索
 *
 * Cycle 69：前缀搜索、子串搜索、最近优先、限制结果数、空查询
 */

import { CommandHistorySearch } from '../src/services/command_history_search.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本搜索 ──

console.log('基本搜索');

{
  const history = [
    'git status',
    'git commit -m "init"',
    'npm install',
    'npm test',
    'git log --oneline',
    'ls -la',
  ];

  const search = new CommandHistorySearch(history);

  const r1 = search.search('git');
  assertEq(r1.length, 3, '找到 3 个 git 命令');

  const r2 = search.search('npm');
  assertEq(r2.length, 2, '找到 2 个 npm 命令');

  const r3 = search.search('xyz');
  assertEq(r3.length, 0, '无匹配返回空');
}

// ── 最近优先 ──

console.log('最近优先');

{
  const history = [
    'git status',
    'git log',
    'git diff',
  ];

  const search = new CommandHistorySearch(history);
  const results = search.search('git');

  // 最近的（最后添加的）排前面
  assertEq(results[0], 'git diff', '最近的排第一');
  assertEq(results[1], 'git log', '倒数第二');
  assertEq(results[2], 'git status', '最早的排最后');
}

// ── 前缀搜索 ──

console.log('前缀搜索');

{
  const history = ['npm install', 'git install-info', 'install script'];
  const search = new CommandHistorySearch(history);

  const r = search.prefixSearch('npm');
  assertEq(r.length, 1, '前缀匹配 1 个');
  assertEq(r[0], 'npm install', '匹配 npm install');

  const r2 = search.prefixSearch('install');
  assertEq(r2.length, 1, '前缀匹配 install');
}

// ── 大小写不敏感 ──

console.log('大小写不敏感');

{
  const history = ['Git Status', 'npm TEST', 'LS -la'];
  const search = new CommandHistorySearch(history);

  const r = search.search('git');
  assertEq(r.length, 1, '大小写不敏感匹配');
  assertEq(r[0], 'Git Status', '返回原始大小写');
}

// ── 限制结果数 ──

console.log('限制结果数');

{
  const history = Array.from({ length: 100 }, (_, i) => `cmd ${i}`);
  const search = new CommandHistorySearch(history);

  const r = search.search('cmd', 5);
  assertEq(r.length, 5, '限制 5 个结果');
  assertEq(r[0], 'cmd 99', '最近的排前');
}

// ── 空查询 ──

console.log('空查询');

{
  const history = ['a', 'b', 'c'];
  const search = new CommandHistorySearch(history);

  const r = search.search('');
  assertEq(r.length, 0, '空查询返回空');

  const r2 = search.search('  ');
  assertEq(r2.length, 0, '空白查询返回空');
}

// ── 空历史 ──

console.log('空历史');

{
  const search = new CommandHistorySearch([]);
  const r = search.search('git');
  assertEq(r.length, 0, '空历史返回空');
}

// ── 去重 ──

console.log('去重');

{
  const history = ['git status', 'npm test', 'git status', 'git status'];
  const search = new CommandHistorySearch(history);

  const r = search.search('git status');
  assertEq(r.length, 1, '去重后只有 1 个');
}

// ── addEntry ──

console.log('addEntry');

{
  const search = new CommandHistorySearch(['old cmd']);
  search.addEntry('new cmd');

  const r = search.search('cmd');
  assertEq(r.length, 2, '添加后可搜到');
  assertEq(r[0], 'new cmd', '新条目排前');
}

// ── getRecent ──

console.log('getRecent');

{
  const history = ['a', 'b', 'c', 'd', 'e'];
  const search = new CommandHistorySearch(history);

  const recent = search.getRecent(3);
  assertEq(recent.length, 3, '最近 3 条');
  assertEq(recent[0], 'e', '最近的排第一');
  assertEq(recent[2], 'c', '第三近的');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
