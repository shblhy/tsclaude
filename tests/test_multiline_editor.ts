/**
 * 测试：REPL 多行编辑器升级（{ 和 """ 模式）
 */
import * as assert from 'node:assert';

/**
 * 模拟 readMultiline 的多行模式检测逻辑
 * 返回 'brace' | 'triple-quote' | 'backslash' | 'single'
 */
function detectMultilineMode(firstLine: string): 'brace' | 'triple-quote' | 'backslash' | 'single' {
  const trimmed = firstLine.trimEnd();
  if (trimmed.endsWith('{')) return 'brace';
  if (trimmed === '"""' || trimmed.endsWith('"""')) return 'triple-quote';
  if (firstLine.endsWith('\\')) return 'backslash';
  return 'single';
}

/** 模拟 { 模式的行收集：收集直到 } */
function collectBraceLines(allLines: string[]): string {
  // allLines[0] 是首行（含 {），后续行直到 } 为止
  const result: string[] = [];
  for (const line of allLines) {
    result.push(line);
    if (line.trim() === '}') break;
  }
  return result.join('\n');
}

/** 模拟 """ 模式的行收集 */
function collectTripleQuoteLines(allLines: string[]): string {
  const result: string[] = [];
  let started = false;
  for (const line of allLines) {
    result.push(line);
    if (started && line.trim() === '"""') break;
    started = true;
  }
  return result.join('\n');
}

// --- 测试 1：检测 { 模式 ---
function testDetectBrace() {
  assert.strictEqual(detectMultilineMode('请帮我写一个函数 {'), 'brace');
  assert.strictEqual(detectMultilineMode('{'), 'brace');
  console.log('  ✓ 检测 { 多行模式');
}

// --- 测试 2：检测 """ 模式 ---
function testDetectTripleQuote() {
  assert.strictEqual(detectMultilineMode('"""'), 'triple-quote');
  assert.strictEqual(detectMultilineMode('代码如下 """'), 'triple-quote');
  console.log('  ✓ 检测 """ 多行模式');
}

// --- 测试 3：检测 \\ 续行 ---
function testDetectBackslash() {
  assert.strictEqual(detectMultilineMode('hello \\'), 'backslash');
  console.log('  ✓ 检测 \\ 续行模式');
}

// --- 测试 4：普通单行 ---
function testDetectSingle() {
  assert.strictEqual(detectMultilineMode('hello world'), 'single');
  assert.strictEqual(detectMultilineMode(''), 'single');
  console.log('  ✓ 检测普通单行模式');
}

// --- 测试 5：{ 模式收集行 ---
function testBraceCollect() {
  const lines = [
    '请修改以下代码 {',
    'function hello() {',
    '  return 42;',
    '}',
  ];
  const result = collectBraceLines(lines);
  assert.ok(result.includes('请修改以下代码'));
  assert.ok(result.includes('function hello'));
  assert.ok(result.endsWith('}'));
  console.log('  ✓ { 模式正确收集到 }');
}

// --- 测试 6：""" 模式收集行 ---
function testTripleQuoteCollect() {
  const lines = [
    '"""',
    'def hello():',
    '    return 42',
    '"""',
  ];
  const result = collectTripleQuoteLines(lines);
  assert.ok(result.includes('def hello'));
  assert.ok(result.includes('return 42'));
  const quoteCount = (result.match(/"""/g) || []).length;
  assert.strictEqual(quoteCount, 2);
  console.log('  ✓ """ 模式正确收集到结束 """');
}

// --- 测试 7：{ 不会误匹配中间的 } ---
function testBraceNestedContent() {
  const lines = [
    '修改 {',
    'if (x) { y = 1; }',
    'done',
    '}',
  ];
  const result = collectBraceLines(lines);
  // 第二行包含 } 但不是单独一行，不会提前结束
  // 实际上 line.trim() === '}' 只匹配单独一行
  assert.ok(result.includes('if (x) { y = 1; }'));
  assert.ok(result.includes('done'));
  console.log('  ✓ { 模式不会被行内 } 误触发结束');
}

// --- 测试 8：行尾空白不影响 { 检测 ---
function testBraceWithTrailingSpace() {
  assert.strictEqual(detectMultilineMode('hello {  '), 'brace');
  console.log('  ✓ 行尾空白不影响 { 检测（trimEnd）');
}

// --- 运行所有测试 ---
console.log('\n=== REPL 多行编辑器升级测试 ===');
testDetectBrace();
testDetectTripleQuote();
testDetectBackslash();
testDetectSingle();
testBraceCollect();
testTripleQuoteCollect();
testBraceNestedContent();
testBraceWithTrailingSpace();
console.log('全部通过 ✓\n');
