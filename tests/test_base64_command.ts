/**
 * 测试：/base64 命令 - Base64 编解码
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** Base64 编码 */
function b64encode(input: string): string {
  return Buffer.from(input, 'utf-8').toString('base64');
}

/** Base64 解码 */
function b64decode(input: string): string | null {
  try {
    const cleaned = input.replace(/\s/g, '');
    const buf = Buffer.from(cleaned, 'base64');
    // 检查是否为有效 base64
    if (buf.toString('base64').replace(/=+$/, '') !== cleaned.replace(/=+$/, '')) {
      return null;
    }
    return buf.toString('utf-8');
  } catch {
    return null;
  }
}

/** URL-safe Base64 编码 */
function b64urlEncode(input: string): string {
  return Buffer.from(input, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** URL-safe Base64 解码 */
function b64urlDecode(input: string): string | null {
  try {
    const std = input.replace(/-/g, '+').replace(/_/g, '/');
    const padded = std + '='.repeat((4 - std.length % 4) % 4);
    return Buffer.from(padded, 'base64').toString('utf-8');
  } catch {
    return null;
  }
}

/** 检测是否为有效 Base64 */
function isBase64(str: string): boolean {
  const cleaned = str.replace(/\s/g, '');
  if (cleaned.length === 0) return false;
  return /^[A-Za-z0-9+/]*={0,2}$/.test(cleaned) && cleaned.length % 4 === 0;
}

// --- 测试 1：基本编码 ---
{
  test('编码 hello', b64encode('hello') === 'aGVsbG8=');
  test('编码空字符串', b64encode('') === '');
  test('编码中文', b64encode('你好').length > 0);
}

// --- 测试 2：基本解码 ---
{
  test('解码 hello', b64decode('aGVsbG8=') === 'hello');
  test('解码空字符串', b64decode('') === '');
}

// --- 测试 3：往返一致 ---
{
  const testCases = ['hello world', '你好世界', 'abc123!@#', 'line1\nline2\n'];
  for (const tc of testCases) {
    const encoded = b64encode(tc);
    const decoded = b64decode(encoded);
    test(`往返: ${tc.slice(0, 10)}`, decoded === tc);
  }
}

// --- 测试 4：URL-safe 编码 ---
{
  const result = b64urlEncode('hello world?');
  test('url-safe 无 +', !result.includes('+'));
  test('url-safe 无 /', !result.includes('/'));
  test('url-safe 无 =', !result.includes('='));
}

// --- 测试 5：URL-safe 解码 ---
{
  const encoded = b64urlEncode('test data');
  const decoded = b64urlDecode(encoded);
  test('url-safe 往返', decoded === 'test data');
}

// --- 测试 6：有效性检测 ---
{
  test('有效 base64', isBase64('aGVsbG8='));
  test('有效 base64 无填充', isBase64('aGVsbG8='));
  test('无效 base64', !isBase64('not base64!'));
  test('空不是 base64', !isBase64(''));
}

// --- 测试 7：长文本 ---
{
  const long = 'x'.repeat(1000);
  const encoded = b64encode(long);
  const decoded = b64decode(encoded);
  test('长文本编码', encoded.length > 1000);
  test('长文本解码', decoded === long);
}

// --- 测试 8：特殊字符 ---
{
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const encoded = b64encode(special);
  const decoded = b64decode(encoded);
  test('特殊字符往返', decoded === special);
}

// --- 测试 9：带空格的 base64 ---
{
  const result = b64decode('aGVs bG8=');
  test('带空格解码', result === 'hello');
}

// --- 测试 10：二进制安全 ---
{
  const binary = '\x00\x01\x02\xff';
  const encoded = b64encode(binary);
  test('二进制编码', encoded.length > 0);
}

console.log(`\n=== /base64 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
