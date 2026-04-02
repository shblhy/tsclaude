/**
 * 测试：UUID 验证与 Agent ID 生成
 *
 * 对应 Claude Code 的 uuid.ts
 *
 * 运行方式：npx tsx tests/test_uuid.ts
 */
import { validateUuid, createAgentId } from '../src/infra/uuid_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: validateUuid 合法 UUID
// ============================================================
{
  test('标准 UUID', validateUuid('550e8400-e29b-41d4-a716-446655440000') !== null);
  test('全小写', validateUuid('550e8400-e29b-41d4-a716-446655440000') === '550e8400-e29b-41d4-a716-446655440000');
  test('全大写', validateUuid('550E8400-E29B-41D4-A716-446655440000') !== null);
  test('混合大小写', validateUuid('550e8400-E29B-41d4-A716-446655440000') !== null);
}

// ============================================================
// Test 2: validateUuid v4
// ============================================================
{
  // 一个典型的 v4 UUID
  test('v4 UUID', validateUuid('6ba7b810-9dad-11d1-80b4-00c04fd430c8') !== null);
}

// ============================================================
// Test 3: validateUuid 全零
// ============================================================
{
  test('全零 UUID', validateUuid('00000000-0000-0000-0000-000000000000') !== null);
}

// ============================================================
// Test 4: validateUuid 无效输入
// ============================================================
{
  test('无连字符', validateUuid('550e8400e29b41d4a716446655440000') === null);
  test('太短', validateUuid('550e8400-e29b-41d4-a716') === null);
  test('太长', validateUuid('550e8400-e29b-41d4-a716-446655440000-extra') === null);
  test('非十六进制', validateUuid('550g8400-e29b-41d4-a716-446655440000') === null);
  test('空字符串', validateUuid('') === null);
  test('随机字符串', validateUuid('not-a-uuid') === null);
}

// ============================================================
// Test 5: validateUuid 非字符串输入
// ============================================================
{
  test('数字', validateUuid(12345) === null);
  test('null', validateUuid(null) === null);
  test('undefined', validateUuid(undefined) === null);
  test('对象', validateUuid({}) === null);
  test('布尔', validateUuid(true) === null);
}

// ============================================================
// Test 6: createAgentId 无标签
// ============================================================
{
  const id = createAgentId();
  test('无标签以 a 开头', id.startsWith('a'));
  test('无标签长度正确', id.length === 17); // 'a' + 16 hex chars
  test('无标签十六进制', /^a[0-9a-f]{16}$/.test(id));
}

// ============================================================
// Test 7: createAgentId 带标签
// ============================================================
{
  const id = createAgentId('compact');
  test('带标签前缀', id.startsWith('acompact-'));
  test('带标签格式', /^acompact-[0-9a-f]{16}$/.test(id));
}

// ============================================================
// Test 8: createAgentId 唯一性
// ============================================================
{
  const ids = new Set<string>();
  for (let i = 0; i < 100; i++) {
    ids.add(createAgentId());
  }
  test('100 个 ID 全部唯一', ids.size === 100);
}

// ============================================================
// Test 9: createAgentId 不同标签
// ============================================================
{
  const id1 = createAgentId('task');
  const id2 = createAgentId('query');
  test('task 标签', id1.startsWith('atask-'));
  test('query 标签', id2.startsWith('aquery-'));
  test('不同标签不同', id1 !== id2);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nUUID tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
