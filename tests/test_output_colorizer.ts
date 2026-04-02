/**
 * 测试：OutputColorizer - 终端输出着色器
 *
 * Cycle 44：ANSI 颜色码、样式组合、strip、条件着色
 */

import { OutputColorizer, Color, Style } from '../src/ui/output_colorizer.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本颜色 ──

console.log('基本颜色');

{
  const red = Color.red('error');
  assert(red.includes('\x1b['), '包含 ANSI 转义');
  assert(red.includes('error'), '包含原始文本');
  assert(red.includes('\x1b[0m'), '包含重置码');
}

{
  const green = Color.green('ok');
  assert(green.includes('ok'), '绿色包含文本');
  assert(green !== 'ok', '与原始不同');
}

{
  const yellow = Color.yellow('warn');
  assert(yellow.includes('warn'), '黄色包含文本');
}

{
  const blue = Color.blue('info');
  assert(blue.includes('info'), '蓝色包含文本');
}

{
  const gray = Color.gray('dim');
  assert(gray.includes('dim'), '灰色包含文本');
}

{
  const cyan = Color.cyan('link');
  assert(cyan.includes('link'), '青色包含文本');
}

// ── 样式 ──

console.log('样式');

{
  const bold = Style.bold('important');
  assert(bold.includes('important'), '粗体包含文本');
  assert(bold.includes('\x1b['), '粗体有 ANSI 码');
}

{
  const dim = Style.dim('secondary');
  assert(dim.includes('secondary'), '暗淡包含文本');
}

{
  const underline = Style.underline('link');
  assert(underline.includes('link'), '下划线包含文本');
}

// ── 去色 ──

console.log('去色');

{
  const colored = Color.red('hello');
  const stripped = OutputColorizer.strip(colored);
  assertEq(stripped, 'hello', '去色后只保留文本');
}

{
  const multi = Color.green(Color.red('nested'));
  const stripped = OutputColorizer.strip(multi);
  assertEq(stripped, 'nested', '嵌套着色也能去色');
}

{
  const plain = 'no colors';
  const stripped = OutputColorizer.strip(plain);
  assertEq(stripped, 'no colors', '无色文本不变');
}

// ── 空字符串 ──

console.log('空字符串');

{
  const result = Color.red('');
  assert(typeof result === 'string', '空字符串返回字符串');
  assertEq(OutputColorizer.strip(result), '', '空字符串去色后为空');
}

// ── 条件着色 ──

console.log('条件着色');

{
  const colorizer = new OutputColorizer({ enabled: true });
  const result = colorizer.colorize('text', 'red');
  assert(result.includes('\x1b['), '启用时有颜色');
}

{
  const colorizer = new OutputColorizer({ enabled: false });
  const result = colorizer.colorize('text', 'red');
  assertEq(result, 'text', '禁用时无颜色');
}

// ── diff 着色 ──

console.log('diff 着色');

{
  const diffText = '+ added line\n- removed line\n  same line';
  const colored = OutputColorizer.colorizeDiff(diffText);
  assert(colored.includes('added'), '包含添加行');
  assert(colored.includes('removed'), '包含删除行');
  assert(colored.includes('same'), '包含未变行');
  // + 行应该用绿色，- 行应该用红色
  const lines = colored.split('\n');
  assert(lines[0].includes('\x1b['), '添加行有颜色');
  assert(lines[1].includes('\x1b['), '删除行有颜色');
}

// ── 状态着色 ──

console.log('状态着色');

{
  const success = OutputColorizer.success('完成');
  assert(success.includes('完成'), '成功消息包含文本');
  assert(success.includes('\x1b['), '成功消息有颜色');
}

{
  const error = OutputColorizer.error('失败');
  assert(error.includes('失败'), '错误消息包含文本');
}

{
  const warn = OutputColorizer.warning('注意');
  assert(warn.includes('注意'), '警告消息包含文本');
}

{
  const info = OutputColorizer.info('提示');
  assert(info.includes('提示'), '信息消息包含文本');
}

// ── 组合样式 ──

console.log('组合样式');

{
  const result = Style.bold(Color.red('bold red'));
  assert(result.includes('bold red'), '组合样式包含文本');
  const stripped = OutputColorizer.strip(result);
  assertEq(stripped, 'bold red', '组合样式去色正确');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
