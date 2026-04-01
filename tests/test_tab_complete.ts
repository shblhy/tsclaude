/**
 * 测试：Tab 命令补全
 */
import * as assert from 'node:assert';

/** 所有可用的斜杠命令 */
const SLASH_COMMANDS = [
  '/help', '/clear', '/compact', '/resume', '/history', '/sessions',
  '/search', '/undo', '/retry', '/export', '/diff', '/log', '/commit',
  '/branch', '/stash', '/model', '/config', '/alias', '/tools', '/mcp',
  '/doctor', '/context', '/grep', '/find', '/cost', '/status', '/run', '/quit',
];

/** 命令补全函数 */
function completeCommand(line: string): [string[], string] {
  // 只处理以 / 开头的输入
  if (!line.startsWith('/')) return [[], line];

  const matches = SLASH_COMMANDS.filter(cmd => cmd.startsWith(line));
  return [matches, line];
}

// --- 测试 1：完整命令 ---
function testFullCommand() {
  const [matches] = completeCommand('/help');
  assert.deepStrictEqual(matches, ['/help']);
  console.log('  ✓ 完整命令匹配');
}

// --- 测试 2：部分匹配 ---
function testPartialMatch() {
  const [matches] = completeCommand('/co');
  assert.ok(matches.includes('/compact'));
  assert.ok(matches.includes('/commit'));
  assert.ok(matches.includes('/config'));
  assert.ok(matches.includes('/cost'));
  assert.ok(matches.includes('/context'));
  assert.strictEqual(matches.length, 5);
  console.log('  ✓ 部分匹配 /co → 5 个结果');
}

// --- 测试 3：单个匹配 ---
function testSingleMatch() {
  const [matches] = completeCommand('/hel');
  assert.deepStrictEqual(matches, ['/help']);
  console.log('  ✓ 单个匹配');
}

// --- 测试 4：无匹配 ---
function testNoMatch() {
  const [matches] = completeCommand('/xyz');
  assert.deepStrictEqual(matches, []);
  console.log('  ✓ 无匹配');
}

// --- 测试 5：仅 / ---
function testSlashOnly() {
  const [matches] = completeCommand('/');
  assert.strictEqual(matches.length, SLASH_COMMANDS.length);
  console.log(`  ✓ 仅 / 显示全部 ${matches.length} 个命令`);
}

// --- 测试 6：不处理非命令 ---
function testNonCommand() {
  const [matches] = completeCommand('hello');
  assert.deepStrictEqual(matches, []);
  console.log('  ✓ 非命令不补全');
}

// --- 测试 7：Git 命令组 ---
function testGitCommands() {
  const [matches] = completeCommand('/br');
  assert.deepStrictEqual(matches, ['/branch']);
  console.log('  ✓ Git 命令匹配');
}

// --- 测试 8：/s 前缀 ---
function testSPrefix() {
  const [matches] = completeCommand('/s');
  assert.ok(matches.includes('/search'));
  assert.ok(matches.includes('/sessions'));
  assert.ok(matches.includes('/stash'));
  assert.ok(matches.includes('/status'));
  console.log(`  ✓ /s 前缀 → ${matches.length} 个结果`);
}

console.log('\n=== Tab 命令补全测试 ===');
testFullCommand();
testPartialMatch();
testSingleMatch();
testNoMatch();
testSlashOnly();
testNonCommand();
testGitCommands();
testSPrefix();
console.log('全部通过 ✓\n');
