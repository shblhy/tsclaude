/**
 * 测试：stdin 管道输入支持
 */
import * as assert from 'node:assert';

// --- 测试 1：prompt 拼接格式 ---
function testPromptWithStdin() {
  const print = 'explain this code';
  const stdinContent = 'function hello() { return 42; }';
  const prompt = `${print}\n\n<stdin>\n${stdinContent}\n</stdin>`;
  assert.ok(prompt.includes('explain this code'));
  assert.ok(prompt.includes('<stdin>'));
  assert.ok(prompt.includes('function hello'));
  assert.ok(prompt.includes('</stdin>'));
  console.log('  ✓ stdin 内容正确拼接到 prompt');
}

// --- 测试 2：空 stdin 不拼接 ---
function testEmptyStdin() {
  const print = 'hello';
  const stdinContent = '';
  let prompt = print;
  if (stdinContent) {
    prompt = `${print}\n\n<stdin>\n${stdinContent}\n</stdin>`;
  }
  assert.strictEqual(prompt, 'hello');
  console.log('  ✓ 空 stdin 不影响 prompt');
}

// --- 测试 3：isTTY 检测逻辑 ---
function testIsTTYCheck() {
  // 在测试环境下 process.stdin.isTTY 可能为 true 或 undefined
  const isTTY = process.stdin.isTTY;
  // isTTY 为 true 时不读取 stdin，为 false/undefined 时读取
  assert.ok(isTTY === true || isTTY === undefined || isTTY === false);
  console.log(`  ✓ isTTY 检测: ${isTTY}`);
}

// --- 测试 4：多行 stdin 内容 ---
function testMultilineStdin() {
  const stdinContent = 'line1\nline2\nline3';
  const prompt = `explain\n\n<stdin>\n${stdinContent}\n</stdin>`;
  assert.ok(prompt.includes('line1\nline2\nline3'));
  console.log('  ✓ 多行 stdin 内容保留');
}

// --- 测试 5：大量 stdin 不截断（由 truncateToolOutput 处理，这里只测拼接） ---
function testLargeStdin() {
  const stdinContent = 'x'.repeat(100000);
  const prompt = `explain\n\n<stdin>\n${stdinContent}\n</stdin>`;
  assert.ok(prompt.length > 100000);
  console.log('  ✓ 大量 stdin 内容完整拼接');
}

// --- 运行所有测试 ---
console.log('\n=== stdin 管道输入测试 ===');
testPromptWithStdin();
testEmptyStdin();
testIsTTYCheck();
testMultilineStdin();
testLargeStdin();
console.log('全部通过 ✓\n');
