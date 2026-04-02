/**
 * 测试：工具 Schema 序列化缓存
 * 运行方式：npx tsx tests/test_tool_schema_cache.ts
 */

import {
  ToolSchemaCache,
  getDefaultToolSchemaCache,
  resetDefaultToolSchemaCache,
} from '../src/services/tool_schema_cache.js';
import type { Tool, ToolResult } from '../src/tools/base.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string): void {
  if (ok) {
    passed++;
    console.log(`  ok  ${label}`);
  } else {
    failed++;
    console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`);
  }
}

/** 创建测试工具 */
function makeTool(name: string, description: string, schema: object = { type: 'object', properties: {} }): Tool {
  return {
    name,
    description,
    inputSchema: schema,
    execute(_input: Record<string, unknown>): ToolResult {
      return { content: 'ok', isError: false };
    },
    isReadOnly: () => true,
    isConcurrencySafe: () => true,
  };
}

// ─── Test 1: 基本序列化 ───────────────────────────────────────────────────
{
  const cache = new ToolSchemaCache();
  const tool = makeTool('ReadFile', '读取文件', { type: 'object', properties: { path: { type: 'string' } } });

  const def = cache.serializeTool(tool);
  assert('T1 序列化-name正确', def.name === 'ReadFile');
  assert('T1 序列化-description正确', def.description === '读取文件');
  assert('T1 序列化-input_schema存在', def.input_schema !== undefined);
}

// ─── Test 2: 同一工具第二次调用使用缓存 ─────────────────────────────────
{
  const cache = new ToolSchemaCache();
  const tool = makeTool('MyTool', 'desc');

  const def1 = cache.serializeTool(tool);
  const def2 = cache.serializeTool(tool);
  assert('T2 缓存命中-返回相同对象引用', def1 === def2);

  const stats = cache.stats();
  assert('T2 缓存命中-hits=1', stats.hits === 1);
  assert('T2 缓存命中-misses=1', stats.misses === 1);
}

// ─── Test 3: schema 变更后缓存失效 ──────────────────────────────────────
{
  const cache = new ToolSchemaCache();
  const schema1 = { type: 'object', properties: { a: { type: 'string' } } };
  const schema2 = { type: 'object', properties: { b: { type: 'number' } } };

  const tool1 = makeTool('T', 'desc', schema1);
  const tool2 = makeTool('T', 'desc', schema2);

  const def1 = cache.serializeTool(tool1);
  const def2 = cache.serializeTool(tool2);
  assert('T3 schema变更-返回不同对象', def1 !== def2);
  assert('T3 schema变更-新schema生效', (def2.input_schema as any).properties.b !== undefined);
}

// ─── Test 4: description 变更后缓存失效 ─────────────────────────────────
{
  const cache = new ToolSchemaCache();
  const tool1 = makeTool('T', 'old description');
  const tool2 = makeTool('T', 'new description');

  const def1 = cache.serializeTool(tool1);
  const def2 = cache.serializeTool(tool2);
  assert('T4 desc变更-返回不同对象', def1 !== def2);
  assert('T4 desc变更-新desc生效', def2.description === 'new description');
}

// ─── Test 5: serializeTools 批量序列化 ──────────────────────────────────
{
  const cache = new ToolSchemaCache();
  const tools = [
    makeTool('Tool1', 'desc1'),
    makeTool('Tool2', 'desc2'),
    makeTool('Tool3', 'desc3'),
  ];

  const defs = cache.serializeTools(tools);
  assert('T5 批量-数量正确', defs.length === 3);
  assert('T5 批量-名称正确', defs[0].name === 'Tool1' && defs[1].name === 'Tool2');
  assert('T5 批量-size=3', cache.size === 3);
}

// ─── Test 6: invalidate 使特定工具失效 ──────────────────────────────────
{
  const cache = new ToolSchemaCache();
  const tool1 = makeTool('T1', 'desc1');
  const tool2 = makeTool('T2', 'desc2');

  cache.serializeTool(tool1);
  cache.serializeTool(tool2);
  assert('T6 invalidate前-has T1', cache.has('T1'));
  assert('T6 invalidate前-has T2', cache.has('T2'));

  cache.invalidate('T1');
  assert('T6 invalidate后-T1 gone', !cache.has('T1'));
  assert('T6 invalidate后-T2 still cached', cache.has('T2'));
}

// ─── Test 7: clear 清空所有 ──────────────────────────────────────────────
{
  const cache = new ToolSchemaCache();
  cache.serializeTool(makeTool('A', 'desc'));
  cache.serializeTool(makeTool('B', 'desc'));
  assert('T7 clear前-size=2', cache.size === 2);

  cache.clear();
  assert('T7 clear后-size=0', cache.size === 0);
  assert('T7 clear后-hits重置', cache.stats().hits === 0);
}

// ─── Test 8: stats hitRate 计算 ──────────────────────────────────────────
{
  const cache = new ToolSchemaCache();
  const tool = makeTool('X', 'desc');

  cache.serializeTool(tool); // miss
  cache.serializeTool(tool); // hit
  cache.serializeTool(tool); // hit
  cache.serializeTool(tool); // hit

  const stats = cache.stats();
  assert('T8 hitRate-hits=3', stats.hits === 3);
  assert('T8 hitRate-misses=1', stats.misses === 1);
  assert('T8 hitRate-rate=0.75', Math.abs(stats.hitRate - 0.75) < 0.001);
}

// ─── Test 9: 全局单例 ────────────────────────────────────────────────────
{
  resetDefaultToolSchemaCache();
  const c1 = getDefaultToolSchemaCache();
  const c2 = getDefaultToolSchemaCache();
  assert('T9 单例-同一实例', c1 === c2);

  resetDefaultToolSchemaCache();
  const c3 = getDefaultToolSchemaCache();
  assert('T9 reset-新实例', c1 !== c3);
}

// ─── Test 10: 空工具数组 ─────────────────────────────────────────────────
{
  const cache = new ToolSchemaCache();
  const defs = cache.serializeTools([]);
  assert('T10 空数组-结果为空', defs.length === 0);
  assert('T10 空数组-size=0', cache.size === 0);
}

// ─── Test 11: 复杂 schema 序列化 ─────────────────────────────────────────
{
  const cache = new ToolSchemaCache();
  const schema = {
    type: 'object',
    properties: {
      path: { type: 'string', description: '文件路径' },
      offset: { type: 'number', minimum: 0 },
      lines: { type: 'array', items: { type: 'string' } },
    },
    required: ['path'],
  };
  const tool = makeTool('ComplexTool', '复杂工具', schema);
  const def = cache.serializeTool(tool);
  assert('T11 复杂schema-input_schema完整', JSON.stringify(def.input_schema) === JSON.stringify(schema));
}

// ─── Test 12: 同名工具 schema 不变时持续命中缓存 ─────────────────────────
{
  const cache = new ToolSchemaCache();
  const schema = { type: 'object', properties: { x: { type: 'string' } } };

  // 每次创建新的 tool 对象，但 name/desc/schema 相同
  for (let i = 0; i < 5; i++) {
    cache.serializeTool(makeTool('StableTool', 'stable', schema));
  }

  const stats = cache.stats();
  assert('T12 稳定工具-misses=1', stats.misses === 1);
  assert('T12 稳定工具-hits=4', stats.hits === 4);
}

console.log(`\n结果: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
