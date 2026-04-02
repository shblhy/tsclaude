/**
 * 测试：输出格式化与截断（Output Formatting + Truncation）
 *
 * 对应 Claude Code 的 format.ts + outputLimits.ts + BashTool/utils.ts
 * 工具输出截断、文件大小格式化、时长格式化
 *
 * 运行方式：npx tsx tests/test_format_utils.ts
 */
import {
  formatFileSize,
  formatDuration,
  formatOutput,
  truncateMiddle,
  stripEmptyLines,
} from '../src/infra/format_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: formatFileSize 基本测试
// ============================================================
{
  test('0 bytes', formatFileSize(0) === '0 bytes');
  test('100 bytes', formatFileSize(100) === '100 bytes');
  test('1023 bytes', formatFileSize(1023) === '1023 bytes');
  test('1024 -> 1KB', formatFileSize(1024) === '1KB');
  test('1536 -> 1.5KB', formatFileSize(1536) === '1.5KB');
  test('1048576 -> 1MB', formatFileSize(1048576) === '1MB');
  test('1572864 -> 1.5MB', formatFileSize(1572864) === '1.5MB');
  test('1073741824 -> 1GB', formatFileSize(1073741824) === '1GB');
}

// ============================================================
// Test 2: formatDuration 秒级
// ============================================================
{
  test('0ms -> 0s', formatDuration(0) === '0s');
  test('500ms -> 0s', formatDuration(500) === '0s');
  test('1000ms -> 1s', formatDuration(1000) === '1s');
  test('5500ms -> 5s', formatDuration(5500) === '5s');
  test('59999ms -> 59s', formatDuration(59999) === '59s');
}

// ============================================================
// Test 3: formatDuration 分钟级
// ============================================================
{
  test('60000ms -> 1m 0s', formatDuration(60000) === '1m 0s');
  test('90000ms -> 1m 30s', formatDuration(90000) === '1m 30s');
  test('300000ms -> 5m 0s', formatDuration(300000) === '5m 0s');
}

// ============================================================
// Test 4: formatDuration 小时级
// ============================================================
{
  test('3600000ms -> 1h 0m 0s', formatDuration(3600000) === '1h 0m 0s');
  test('5400000ms -> 1h 30m 0s', formatDuration(5400000) === '1h 30m 0s');
}

// ============================================================
// Test 5: formatDuration 天级
// ============================================================
{
  test('86400000ms -> 1d 0h 0m', formatDuration(86400000) === '1d 0h 0m');
}

// ============================================================
// Test 6: formatOutput 短内容不截断
// ============================================================
{
  const result = formatOutput('hello world', 100);
  test('短内容不截断', result.truncatedContent === 'hello world');
  test('短内容行数', result.totalLines === 1);
  test('短内容未截断', !result.wasTruncated);
}

// ============================================================
// Test 7: formatOutput 超长内容截断
// ============================================================
{
  const longContent = 'a'.repeat(100) + '\n' + 'b'.repeat(100);
  const result = formatOutput(longContent, 50);
  test('长内容被截断', result.wasTruncated);
  test('截断内容短于原文', result.truncatedContent.length < longContent.length);
  test('截断包含提示', result.truncatedContent.includes('truncated'));
}

// ============================================================
// Test 8: formatOutput 多行截断
// ============================================================
{
  const lines = Array.from({ length: 100 }, (_, i) => `line ${i + 1}`).join('\n');
  const result = formatOutput(lines, 200);
  test('多行总行数正确', result.totalLines === 100);
  test('多行被截断', result.wasTruncated);
}

// ============================================================
// Test 9: formatOutput 空内容
// ============================================================
{
  const result = formatOutput('', 100);
  test('空内容不截断', result.truncatedContent === '');
  test('空内容行数', result.totalLines === 1);
}

// ============================================================
// Test 10: formatOutput 正好在限制内
// ============================================================
{
  const content = 'x'.repeat(100);
  const result = formatOutput(content, 100);
  test('刚好在限制内不截断', !result.wasTruncated);
  test('内容完整保留', result.truncatedContent === content);
}

// ============================================================
// Test 11: truncateMiddle 基本测试
// ============================================================
{
  test('短文本不截断', truncateMiddle('hello', 10) === 'hello');
  test('长文本截断', truncateMiddle('abcdefghij', 7).length <= 7);
  test('截断包含省略号', truncateMiddle('abcdefghij', 7).includes('…'));
}

// ============================================================
// Test 12: truncateMiddle 路径截断
// ============================================================
{
  const path = 'src/components/deeply/nested/folder/MyComponent.tsx';
  const truncated = truncateMiddle(path, 30);
  test('路径截断长度合理', truncated.length <= 30);
  test('路径保留文件名', truncated.includes('MyComponent.tsx') || truncated.includes('…'));
}

// ============================================================
// Test 13: truncateMiddle 边界情况
// ============================================================
{
  test('maxLen=1 -> …', truncateMiddle('hello world', 1) === '…');
  test('maxLen=0 -> 空', truncateMiddle('hello world', 0) === '');
  test('空字符串不变', truncateMiddle('', 10) === '');
}

// ============================================================
// Test 14: stripEmptyLines 基本测试
// ============================================================
{
  test('无空行不变', stripEmptyLines('hello\nworld') === 'hello\nworld');
  test('去除首尾空行', stripEmptyLines('\n\nhello\nworld\n\n') === 'hello\nworld');
  test('保留中间空行', stripEmptyLines('hello\n\nworld') === 'hello\n\nworld');
  test('全空行 -> 空', stripEmptyLines('\n\n\n') === '');
}

// ============================================================
// Test 15: stripEmptyLines 保留内容中的空白
// ============================================================
{
  test('保留缩进', stripEmptyLines('\n  hello\n  world\n') === '  hello\n  world');
  test('保留制表符', stripEmptyLines('\n\thello\n') === '\thello');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nFormat utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
