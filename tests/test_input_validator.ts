/**
 * 测试：InputValidator - 用户输入校验器
 *
 * Cycle 53：斜杠命令格式、参数解析、路径校验、注入防护
 */

import { InputValidator, type ParsedCommand } from '../src/services/input_validator.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 命令解析 ──

console.log('命令解析');

{
  const parsed = InputValidator.parseCommand('/help');
  assertEq(parsed.command, '/help', '命令名');
  assertEq(parsed.args, '', '无参数');
}

{
  const parsed = InputValidator.parseCommand('/model sonnet');
  assertEq(parsed.command, '/model', '命令名');
  assertEq(parsed.args, 'sonnet', '参数');
}

{
  const parsed = InputValidator.parseCommand('/config set temperature 0.7');
  assertEq(parsed.command, '/config', '命令名');
  assertEq(parsed.args, 'set temperature 0.7', '多参数');
}

{
  const parsed = InputValidator.parseCommand('hello world');
  assertEq(parsed.command, '', '非命令无命令名');
  assertEq(parsed.args, '', '非命令无参数');
  assertEq(parsed.isCommand, false, '不是命令');
}

{
  const parsed = InputValidator.parseCommand('/help');
  assertEq(parsed.isCommand, true, '是命令');
}

// ── 命令验证 ──

console.log('命令验证');

{
  const knownCommands = ['/help', '/clear', '/model', '/config', '/quit'];
  const result = InputValidator.validateCommand('/help', knownCommands);
  assertEq(result.valid, true, '/help 合法');
}

{
  const knownCommands = ['/help', '/clear', '/model'];
  const result = InputValidator.validateCommand('/modle', knownCommands);
  assertEq(result.valid, false, '/modle 非法');
  assert(result.suggestion !== undefined, '有建议');
}

{
  const knownCommands = ['/help', '/history', '/head'];
  const result = InputValidator.validateCommand('/hel', knownCommands);
  assertEq(result.valid, false, '/hel 非法');
  assert(result.suggestion === '/help', '建议 /help');
}

// ── 路径校验 ──

console.log('路径校验');

{
  assertEq(InputValidator.isValidPath('/tmp/file.ts'), true, '绝对路径合法');
  assertEq(InputValidator.isValidPath('src/file.ts'), true, '相对路径合法');
  assertEq(InputValidator.isValidPath(''), false, '空路径非法');
  assertEq(InputValidator.isValidPath('file with spaces.ts'), true, '含空格路径合法');
}

// ── 数字参数校验 ──

console.log('数字参数校验');

{
  const result = InputValidator.validateNumber('42', { min: 0, max: 100 });
  assertEq(result.valid, true, '42 在 0-100 范围');
  assertEq(result.value, 42, '解析值 42');
}

{
  const result = InputValidator.validateNumber('0.7', { min: 0, max: 1 });
  assertEq(result.valid, true, '0.7 在 0-1 范围');
}

{
  const result = InputValidator.validateNumber('abc', { min: 0, max: 100 });
  assertEq(result.valid, false, 'abc 不是数字');
}

{
  const result = InputValidator.validateNumber('150', { min: 0, max: 100 });
  assertEq(result.valid, false, '150 超出范围');
}

{
  const result = InputValidator.validateNumber('-5', { min: 0, max: 100 });
  assertEq(result.valid, false, '-5 低于范围');
}

// ── 注入检测 ──

console.log('注入检测');

{
  assertEq(InputValidator.hasSuspiciousContent('normal text'), false, '正常文本');
  assertEq(InputValidator.hasSuspiciousContent('$(rm -rf /)'), true, '$() 命令注入');
  assertEq(InputValidator.hasSuspiciousContent('`whoami`'), true, '反引号注入');
  assertEq(InputValidator.hasSuspiciousContent('hello; rm -rf /'), true, '; 分号注入');
  assertEq(InputValidator.hasSuspiciousContent('hello && echo hacked'), true, '&& 注入');
  assertEq(InputValidator.hasSuspiciousContent('hello | cat /etc/passwd'), true, '管道注入');
}

{
  // 代码内容中的正常用法不应误报（仅在工具参数场景下检测）
  assertEq(InputValidator.hasSuspiciousContent('const x = `hello`', { codeContext: true }), false, '代码中反引号不误报');
}

// ── 空白和长度 ──

console.log('空白和长度');

{
  assertEq(InputValidator.isBlank(''), true, '空字符串');
  assertEq(InputValidator.isBlank('   '), true, '空白');
  assertEq(InputValidator.isBlank('\n\t'), true, '换行制表');
  assertEq(InputValidator.isBlank('hello'), false, '有内容');
}

{
  assertEq(InputValidator.isTooLong('short', 100), false, '短文本');
  assertEq(InputValidator.isTooLong('x'.repeat(200), 100), true, '超长文本');
}

// ── sanitize ──

console.log('sanitize');

{
  const input = '  hello world  \n';
  const result = InputValidator.sanitize(input);
  assertEq(result, 'hello world', 'trim 空白');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
