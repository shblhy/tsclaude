/**
 * ToolSchemaSerializer 单元测试
 * TDD: 先写测试
 *
 * 对应 Claude Code 的 toolSchemaCache.ts
 * 工具 Schema 序列化缓存，避免重复序列化工具定义
 */
import { describe, it, expect, vi } from 'vitest';
import { ToolSchemaSerializer, type ToolSchema } from './tool_schema_serializer.js';

const sampleSchema: ToolSchema = {
  name: 'Read',
  description: 'Read a file from the filesystem',
  inputSchema: {
    type: 'object',
    properties: {
      file_path: { type: 'string', description: 'Absolute path to file' },
    },
    required: ['file_path'],
  },
};

describe('ToolSchemaSerializer', () => {
  describe('serialize', () => {
    it('serializes a tool schema to JSON string', () => {
      const serializer = new ToolSchemaSerializer();
      const result = serializer.serialize(sampleSchema);
      expect(typeof result).toBe('string');
      const parsed = JSON.parse(result);
      expect(parsed.name).toBe('Read');
    });

    it('serialized string contains all fields', () => {
      const serializer = new ToolSchemaSerializer();
      const result = serializer.serialize(sampleSchema);
      expect(result).toContain('Read');
      expect(result).toContain('file_path');
    });
  });

  describe('caching', () => {
    it('returns same string reference on repeated calls', () => {
      const serializer = new ToolSchemaSerializer();
      const first = serializer.serialize(sampleSchema);
      const second = serializer.serialize(sampleSchema);
      expect(first).toBe(second); // same reference, not just equal
    });

    it('does not re-serialize when schema unchanged (verified via cache stats)', () => {
      const serializer = new ToolSchemaSerializer();
      serializer.serialize(sampleSchema); // miss
      serializer.serialize(sampleSchema); // hit
      const stats = serializer.getCacheStats();
      expect(stats.misses).toBe(1);
      expect(stats.hits).toBe(1);
    });

    it('re-serializes when schema changes', () => {
      const serializer = new ToolSchemaSerializer();
      const first = serializer.serialize(sampleSchema);
      const modified = { ...sampleSchema, description: 'Updated description' };
      const second = serializer.serialize(modified);
      expect(first).not.toBe(second);
    });
  });

  describe('serializeAll', () => {
    it('serializes array of schemas', () => {
      const serializer = new ToolSchemaSerializer();
      const schemas: ToolSchema[] = [
        sampleSchema,
        { name: 'Write', description: 'Write a file', inputSchema: { type: 'object', properties: {} } },
      ];
      const result = serializer.serializeAll(schemas);
      expect(result).toHaveLength(2);
      expect(result[0]).toContain('Read');
      expect(result[1]).toContain('Write');
    });

    it('caches individual schemas within serializeAll', () => {
      const serializer = new ToolSchemaSerializer();
      const schemas = [sampleSchema];
      const first = serializer.serializeAll(schemas);
      const second = serializer.serializeAll(schemas);
      expect(first[0]).toBe(second[0]);
    });
  });

  describe('getCacheStats', () => {
    it('tracks hit and miss counts', () => {
      const serializer = new ToolSchemaSerializer();
      serializer.serialize(sampleSchema); // miss
      serializer.serialize(sampleSchema); // hit
      serializer.serialize(sampleSchema); // hit
      const stats = serializer.getCacheStats();
      expect(stats.hits).toBe(2);
      expect(stats.misses).toBe(1);
    });

    it('starts with zero stats', () => {
      const serializer = new ToolSchemaSerializer();
      const stats = serializer.getCacheStats();
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
    });
  });

  describe('invalidate', () => {
    it('invalidates cache for specific tool', () => {
      const serializer = new ToolSchemaSerializer();
      serializer.serialize(sampleSchema); // miss #1 -> stats reset after invalidate
      serializer.invalidate('Read');      // clears cache and resets stats
      serializer.serialize(sampleSchema); // miss #1 after reset
      const newStats = serializer.getCacheStats();
      expect(newStats.misses).toBe(1);
      expect(newStats.hits).toBe(0);
    });

    it('clear removes all cached entries', () => {
      const serializer = new ToolSchemaSerializer();
      serializer.serialize(sampleSchema);
      serializer.clear();
      const stats = serializer.getCacheStats();
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
    });
  });

  describe('computeCacheKey', () => {
    it('same schema produces same key', () => {
      const serializer = new ToolSchemaSerializer();
      const key1 = serializer.computeCacheKey(sampleSchema);
      const key2 = serializer.computeCacheKey(sampleSchema);
      expect(key1).toBe(key2);
    });

    it('different schemas produce different keys', () => {
      const serializer = new ToolSchemaSerializer();
      const key1 = serializer.computeCacheKey(sampleSchema);
      const key2 = serializer.computeCacheKey({ ...sampleSchema, description: 'Different' });
      expect(key1).not.toBe(key2);
    });
  });
});
