/**
 * 测试：uuid_utils - UUID 验证与 Agent ID 生成
 *
 * Cycle 83：validateUuid、createAgentId、格式校验
 */

import { validateUuid, createAgentId } from '../src/infra/uuid_utils.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── validateUuid 有效 ──

console.log('validateUuid 有效');

{
  const valid = '550e8400-e29b-41d4-a716-446655440000';
  const result = validateUuid(valid);
  assertEq(result, valid, '有效 UUID 返回原值');
}

{
  const upper = '550E8400-E29B-41D4-A716-446655440000';
  assert(validateUuid(upper) !== null, '大写 UUID 有效');
}

// ── validateUuid 无效 ──

console.log('validateUuid 无效');

{
  assertEq(validateUuid('not-a-uuid'), null, '非 UUID 返回 null');
  assertEq(validateUuid(''), null, '空字符串');
  assertEq(validateUuid(123), null, '数字');
  assertEq(validateUuid(null), null, 'null');
  assertEq(validateUuid(undefined), null, 'undefined');
  assertEq(validateUuid('550e8400-e29b-41d4-a716'), null, '截断的 UUID');
  assertEq(validateUuid('550e8400-e29b-41d4-a716-44665544000g'), null, '含非 hex 字符');
  assertEq(validateUuid('550e8400e29b41d4a716446655440000'), null, '无连字符');
}

// ── createAgentId 无标签 ──

console.log('createAgentId 无标签');

{
  const id = createAgentId();
  assert(id.startsWith('a'), '以 a 开头');
  assertEq(id.length, 17, '长度 1+16=17');
  assert(/^a[0-9a-f]{16}$/.test(id), '格式 a + 16 hex');
}

// ── createAgentId 有标签 ──

console.log('createAgentId 有标签');

{
  const id = createAgentId('compact');
  assert(id.startsWith('acompact-'), '以 alabel- 开头');
  assert(id.length > 10, '有足够长度');
  assert(/^acompact-[0-9a-f]{16}$/.test(id), '格式正确');
}

// ── 唯一性 ──

console.log('唯一性');

{
  const ids = new Set<string>();
  for (let i = 0; i < 100; i++) {
    ids.add(createAgentId());
  }
  assertEq(ids.size, 100, '100 个唯一 ID');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
