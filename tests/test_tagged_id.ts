/**
 * 测试：Tagged ID 编码器（Base58）
 *
 * 对应 Claude Code 的 taggedId.ts
 * UUID → Tagged ID 格式编码（如 "user_01PaGUP2rbg1XDh7Z9W1CEpd"）
 *
 * 运行方式：npx tsx tests/test_tagged_id.ts
 */
import { toTaggedId } from '../src/infra/tagged_id.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 基本格式
// ============================================================
{
  const id = toTaggedId('user', '550e8400-e29b-41d4-a716-446655440000');
  test('以 tag_ 开头', id.startsWith('user_'));
  test('版本号 01', id.startsWith('user_01'));
  // tag(4) + _(1) + version(2) + base58(22) = 29
  test('总长度', id.length === 29);
}

// ============================================================
// Test 2: 不同 tag
// ============================================================
{
  const userId = toTaggedId('user', '550e8400-e29b-41d4-a716-446655440000');
  const orgId = toTaggedId('org', '550e8400-e29b-41d4-a716-446655440000');
  test('user tag', userId.startsWith('user_01'));
  test('org tag', orgId.startsWith('org_01'));
  // 同 UUID 不同 tag，base58 部分相同
  test('同 UUID 不同 tag', userId.slice(5) === orgId.slice(4));
}

// ============================================================
// Test 3: 无连字符 UUID
// ============================================================
{
  const id1 = toTaggedId('user', '550e8400-e29b-41d4-a716-446655440000');
  const id2 = toTaggedId('user', '550e8400e29b41d4a716446655440000');
  test('有无连字符结果相同', id1 === id2);
}

// ============================================================
// Test 4: 确定性
// ============================================================
{
  const id1 = toTaggedId('test', '6ba7b810-9dad-11d1-80b4-00c04fd430c8');
  const id2 = toTaggedId('test', '6ba7b810-9dad-11d1-80b4-00c04fd430c8');
  test('同输入同输出', id1 === id2);
}

// ============================================================
// Test 5: Base58 字符集
// ============================================================
{
  const id = toTaggedId('x', '550e8400-e29b-41d4-a716-446655440000');
  const encoded = id.slice(4); // 去掉 "x_01"
  // Base58 不含 0, O, I, l
  test('无 0', !encoded.includes('0'));
  test('无 O', !encoded.includes('O'));
  test('无 I', !encoded.includes('I'));
  test('无 l', !encoded.includes('l'));
  // 只含合法 Base58 字符
  const base58Chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const allValid = [...encoded].every(c => base58Chars.includes(c));
  test('全部为 Base58 字符', allValid);
}

// ============================================================
// Test 6: 编码长度固定
// ============================================================
{
  // 不同 UUID 编码后长度相同
  const id1 = toTaggedId('t', '00000000-0000-0000-0000-000000000000');
  const id2 = toTaggedId('t', 'ffffffff-ffff-ffff-ffff-ffffffffffff');
  const id3 = toTaggedId('t', '550e8400-e29b-41d4-a716-446655440000');
  const base58Len1 = id1.length - 4; // 去掉 "t_01"
  const base58Len2 = id2.length - 4;
  const base58Len3 = id3.length - 4;
  test('全零 base58 长度 22', base58Len1 === 22);
  test('全 f base58 长度 22', base58Len2 === 22);
  test('普通 base58 长度 22', base58Len3 === 22);
}

// ============================================================
// Test 7: 全零 UUID
// ============================================================
{
  const id = toTaggedId('user', '00000000-0000-0000-0000-000000000000');
  test('全零 UUID 可编码', typeof id === 'string');
  test('全零 UUID 格式正确', id.startsWith('user_01'));
}

// ============================================================
// Test 8: 无效 UUID 抛错
// ============================================================
{
  let threw = false;
  try {
    toTaggedId('user', 'not-a-uuid');
  } catch {
    threw = true;
  }
  test('无效 UUID 抛错', threw);
}

// ============================================================
// Test 9: 短 hex 抛错
// ============================================================
{
  let threw = false;
  try {
    toTaggedId('user', 'abcdef');
  } catch {
    threw = true;
  }
  test('短 hex 抛错', threw);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nTagged ID tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
