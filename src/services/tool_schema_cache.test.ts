/**
 * TDD: ToolSchemaCache - 工具 Schema 序列化缓存测试
 *
 * 对应 Claude Code 的 toolSchemaCache.ts
 * 验证缓存命中/未命中逻辑、失效机制、批量序列化
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  ToolSchemaCache,
  type ApiToolDef,
  getDefaultToolSchemaCache,
  resetDefaultToolSchemaCache,
} from './tool_schema_cache.js';
import type { Tool, ToolResult } from '../tools/base.js';

/** 最小工具实现，供测试使用 */
function makeTool(name: string, description: string, schema: object): Tool {
  return {
    name,
    description,
    inputSchema: schema,
    execute(_input: Record<string, unknown>): ToolResult { return { content: '', isError: false }; },
    isReadOnly() { return true; },
    isConcurrencySafe() { return true; },
  };
}

describe('ToolSchemaCache', () => {
  let cache: ToolSchemaCache;

  beforeEach(() => {
    cache = new ToolSchemaCache();
  });

  it('首次序列化工具，缓存未命中，返回正确的 ApiToolDef', () => {
    const tool = makeTool('Read', '读取文件', { type: 'object' });
    const def = cache.serializeTool(tool);
    assert.strictEqual(def.name, 'Read');
    assert.strictEqual(def.description, '读取文件');
    assert.deepStrictEqual(def.input_schema, { type: 'object' });
  });

  it('第二次序列化相同工具，缓存命中，返回同一对象引用', () => {
    const tool = makeTool('Read', '读取文件', { type: 'object' });
    const def1 = cache.serializeTool(tool);
    const def2 = cache.serializeTool(tool);
    assert.strictEqual(def1, def2, '应返回相同对象引用（缓存命中）');
  });

  it('工具 description 变更后，缓存失效，重新序列化', () => {
    const tool1 = makeTool('Read', 'v1 description', { type: 'object' });
    const def1 = cache.serializeTool(tool1);

    const tool2 = makeTool('Read', 'v2 description', { type: 'object' });
    const def2 = cache.serializeTool(tool2);

    assert.notStrictEqual(def1, def2);
    assert.strictEqual(def2.description, 'v2 description');
  });

  it('工具 inputSchema 变更后，缓存失效，重新序列化', () => {
    const tool1 = makeTool('Read', 'desc', { type: 'object', properties: { path: { type: 'string' } } });
    const def1 = cache.serializeTool(tool1);

    const tool2 = makeTool('Read', 'desc', { type: 'object', properties: { path: { type: 'string' }, encoding: { type: 'string' } } });
    const def2 = cache.serializeTool(tool2);

    assert.notStrictEqual(def1, def2);
  });

  it('stats 正确统计命中率', () => {
    const tool = makeTool('Bash', 'run command', { type: 'object' });
    cache.serializeTool(tool); // miss
    cache.serializeTool(tool); // hit
    cache.serializeTool(tool); // hit

    const s = cache.stats();
    assert.strictEqual(s.misses, 1);
    assert.strictEqual(s.hits, 2);
    assert.ok(Math.abs(s.hitRate - 2 / 3) < 0.001);
  });

  it('serializeTools 批量序列化返回正确数组', () => {
    const tools = [
      makeTool('Read', 'read', {}),
      makeTool('Write', 'write', {}),
      makeTool('Bash', 'bash', {}),
    ];
    const defs = cache.serializeTools(tools);
    assert.strictEqual(defs.length, 3);
    assert.deepStrictEqual(defs.map((d: ApiToolDef) => d.name), ['Read', 'Write', 'Bash']);
  });

  it('invalidate 清除指定工具的缓存', () => {
    const tool = makeTool('Read', 'desc', {});
    const def1 = cache.serializeTool(tool);
    cache.invalidate('Read');
    const def2 = cache.serializeTool(tool);
    assert.notStrictEqual(def1, def2, '失效后应重新序列化');
  });

  it('clear 清空所有缓存并重置统计', () => {
    cache.serializeTool(makeTool('Read', 'desc', {}));
    cache.serializeTool(makeTool('Write', 'desc', {}));
    cache.clear();
    assert.strictEqual(cache.size, 0);
    assert.strictEqual(cache.stats().hits, 0);
    assert.strictEqual(cache.stats().misses, 0);
  });

  it('has 正确检测工具是否已缓存', () => {
    assert.strictEqual(cache.has('Read'), false);
    cache.serializeTool(makeTool('Read', 'desc', {}));
    assert.strictEqual(cache.has('Read'), true);
  });

  it('getDefaultToolSchemaCache 返回同一单例', () => {
    resetDefaultToolSchemaCache();
    const a = getDefaultToolSchemaCache();
    const b = getDefaultToolSchemaCache();
    assert.strictEqual(a, b);
  });

  it('resetDefaultToolSchemaCache 重置后返回新实例', () => {
    const a = getDefaultToolSchemaCache();
    resetDefaultToolSchemaCache();
    const b = getDefaultToolSchemaCache();
    assert.notStrictEqual(a, b);
  });
});
