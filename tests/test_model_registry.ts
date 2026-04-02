/**
 * 测试：模型注册表（Model Registry）
 *
 * 维护支持的模型列表、上下文窗口、定价信息、别名
 *
 * 运行方式：npx tsx tests/test_model_registry.ts
 */
import {
  ModelRegistry,
  resolveModelName,
  getContextWindow,
  isValidModel,
  listModels,
  type ModelInfo,
} from '../src/services/model_registry.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: resolveModelName 精确匹配
// ============================================================
{
  test('精确匹配 claude-sonnet-4-6', resolveModelName('claude-sonnet-4-6') === 'claude-sonnet-4-6');
  test('精确匹配 claude-opus-4-6', resolveModelName('claude-opus-4-6') === 'claude-opus-4-6');
  test('精确匹配 claude-haiku-4-5', resolveModelName('claude-haiku-4-5') === 'claude-haiku-4-5');
}

// ============================================================
// Test 2: resolveModelName 别名
// ============================================================
{
  test('别名 sonnet → claude-sonnet-4-6', resolveModelName('sonnet') === 'claude-sonnet-4-6');
  test('别名 opus → claude-opus-4-6', resolveModelName('opus') === 'claude-opus-4-6');
  test('别名 haiku → claude-haiku-4-5', resolveModelName('haiku') === 'claude-haiku-4-5');
}

// ============================================================
// Test 3: resolveModelName 大小写不敏感
// ============================================================
{
  test('大写 SONNET', resolveModelName('SONNET') === 'claude-sonnet-4-6');
  test('混合大小写 Opus', resolveModelName('Opus') === 'claude-opus-4-6');
  test('大写全名', resolveModelName('CLAUDE-SONNET-4-6') === 'claude-sonnet-4-6');
}

// ============================================================
// Test 4: resolveModelName 模糊匹配
// ============================================================
{
  const r1 = resolveModelName('claude-sonnet');
  test('部分匹配 claude-sonnet', r1 !== null && r1.includes('sonnet'));

  const r2 = resolveModelName('claude-opus');
  test('部分匹配 claude-opus', r2 !== null && r2.includes('opus'));
}

// ============================================================
// Test 5: resolveModelName 未知模型
// ============================================================
{
  test('未知模型返回原名', resolveModelName('unknown-model') === 'unknown-model');
  test('自定义模型保留原名', resolveModelName('my-custom-model') === 'my-custom-model');
}

// ============================================================
// Test 6: isValidModel
// ============================================================
{
  test('sonnet 有效', isValidModel('claude-sonnet-4-6'));
  test('opus 有效', isValidModel('claude-opus-4-6'));
  test('haiku 有效', isValidModel('claude-haiku-4-5'));
  test('别名 sonnet 有效', isValidModel('sonnet'));
  test('未知模型无效', !isValidModel('nonexistent-xyz'));
}

// ============================================================
// Test 7: getContextWindow
// ============================================================
{
  const sw = getContextWindow('claude-sonnet-4-6');
  test('sonnet 有上下文窗口', sw > 0);
  test('sonnet 上下文 >= 200000', sw >= 200000);

  const ow = getContextWindow('claude-opus-4-6');
  test('opus 有上下文窗口', ow > 0);
  test('opus 上下文 >= 200000', ow >= 200000);

  const hw = getContextWindow('claude-haiku-4-5');
  test('haiku 有上下文窗口', hw > 0);
}

// ============================================================
// Test 8: getContextWindow 未知模型
// ============================================================
{
  const uw = getContextWindow('unknown-model');
  test('未知模型有默认上下文', uw > 0);
  test('未知模型默认 200000', uw === 200000);
}

// ============================================================
// Test 9: listModels
// ============================================================
{
  const models = listModels();
  test('至少 3 个模型', models.length >= 3);

  const names = models.map(m => m.id);
  test('包含 sonnet', names.some(n => n.includes('sonnet')));
  test('包含 opus', names.some(n => n.includes('opus')));
  test('包含 haiku', names.some(n => n.includes('haiku')));
}

// ============================================================
// Test 10: ModelInfo 结构
// ============================================================
{
  const models = listModels();
  const sonnet = models.find(m => m.id.includes('sonnet'));
  test('ModelInfo 有 id', typeof sonnet?.id === 'string');
  test('ModelInfo 有 name', typeof sonnet?.name === 'string');
  test('ModelInfo 有 contextWindow', typeof sonnet?.contextWindow === 'number');
  test('ModelInfo 有 maxOutputTokens', typeof sonnet?.maxOutputTokens === 'number');
}

// ============================================================
// Test 11: ModelRegistry 实例
// ============================================================
{
  const registry = new ModelRegistry();
  test('创建成功', registry instanceof ModelRegistry);
  test('获取模型', registry.getModel('sonnet') !== undefined);
  test('列出模型', registry.list().length >= 3);
  test('解析别名', registry.resolve('sonnet') === 'claude-sonnet-4-6');
}

// ============================================================
// Test 12: ModelRegistry 自定义模型
// ============================================================
{
  const registry = new ModelRegistry();
  registry.addModel({
    id: 'my-custom-model',
    name: 'Custom Model',
    contextWindow: 100000,
    maxOutputTokens: 4096,
    aliases: ['custom'],
  });

  test('自定义模型已注册', isValidModel('my-custom-model'));
  test('自定义别名生效', registry.resolve('custom') === 'my-custom-model');
  test('自定义上下文窗口', registry.getContextWindow('my-custom-model') === 100000);
}

// ============================================================
// Test 13: 旧版模型兼容
// ============================================================
{
  const r1 = resolveModelName('claude-3-5-sonnet-20241022');
  test('3.5 sonnet 精确匹配', r1 === 'claude-3-5-sonnet-20241022');

  const r2 = resolveModelName('claude-3-5-haiku-20241022');
  test('3.5 haiku 精确匹配', r2 === 'claude-3-5-haiku-20241022');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nModel registry tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
