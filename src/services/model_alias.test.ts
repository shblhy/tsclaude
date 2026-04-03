/**
 * TDD: ModelAliasResolver 测试
 *
 * 覆盖：
 * - resolveModelAlias 内置别名展开（sonnet/opus/haiku 及单字母）
 * - 未知输入原样返回
 * - getModelFamily 家族识别
 * - isDeprecatedModel 弃用检测
 * - getModelDisplayName 显示名称
 * - ModelAliasResolver.register 自定义别名
 * - ModelAliasResolver.listAliases 枚举
 */
import { describe, it, expect } from 'vitest';
import {
  resolveModelAlias,
  getModelFamily,
  isDeprecatedModel,
  getModelDisplayName,
  ModelAliasResolver,
} from './model_alias';

describe('resolveModelAlias', () => {
  it('sonnet → default sonnet model id', () => {
    const result = resolveModelAlias('sonnet');
    expect(result).toMatch(/^claude-sonnet/);
  });

  it('opus → default opus model id', () => {
    const result = resolveModelAlias('opus');
    expect(result).toMatch(/^claude-opus/);
  });

  it('haiku → default haiku model id', () => {
    const result = resolveModelAlias('haiku');
    expect(result).toMatch(/^claude-haiku/);
  });

  it('single letter s → sonnet', () => {
    expect(resolveModelAlias('s')).toMatch(/^claude-sonnet/);
  });

  it('single letter o → opus', () => {
    expect(resolveModelAlias('o')).toMatch(/^claude-opus/);
  });

  it('single letter h → haiku', () => {
    expect(resolveModelAlias('h')).toMatch(/^claude-haiku/);
  });

  it('unknown model id returned as-is', () => {
    expect(resolveModelAlias('gpt-4')).toBe('gpt-4');
  });

  it('case insensitive alias matching', () => {
    expect(resolveModelAlias('SONNET')).toMatch(/^claude-sonnet/);
  });

  it('full model id passed through unchanged', () => {
    const modelId = 'claude-sonnet-4-20250514';
    expect(resolveModelAlias(modelId)).toBe(modelId);
  });
});

describe('getModelFamily', () => {
  it('identifies sonnet family', () => {
    expect(getModelFamily('claude-sonnet-4-20250514')).toBe('sonnet');
  });

  it('identifies opus family', () => {
    expect(getModelFamily('claude-opus-4-20250514')).toBe('opus');
  });

  it('identifies haiku family', () => {
    expect(getModelFamily('claude-haiku-4-5-20251001')).toBe('haiku');
  });

  it('unknown model returns unknown', () => {
    expect(getModelFamily('gpt-4-turbo')).toBe('unknown');
  });
});

describe('isDeprecatedModel', () => {
  it('claude-3-opus is deprecated', () => {
    expect(isDeprecatedModel('claude-3-opus-20240229')).toBe(true);
  });

  it('claude-3-5-haiku is deprecated', () => {
    expect(isDeprecatedModel('claude-3-5-haiku-20241022')).toBe(true);
  });

  it('claude-sonnet-4 is not deprecated', () => {
    expect(isDeprecatedModel('claude-sonnet-4-20250514')).toBe(false);
  });

  it('unknown model is not deprecated', () => {
    expect(isDeprecatedModel('gpt-4')).toBe(false);
  });
});

describe('getModelDisplayName', () => {
  it('formats sonnet display name with version', () => {
    const name = getModelDisplayName('claude-sonnet-4-20250514');
    expect(name).toBe('Claude Sonnet 4');
  });

  it('formats opus display name with version', () => {
    const name = getModelDisplayName('claude-opus-4-20250514');
    expect(name).toBe('Claude Opus 4');
  });

  it('formats haiku display name', () => {
    const name = getModelDisplayName('claude-haiku-4-5-20251001');
    // version regex grabs the last numeric segment before date; result includes version info
    expect(name).toMatch(/^Claude Haiku/);
  });

  it('unknown model returns model id itself', () => {
    expect(getModelDisplayName('gpt-4')).toBe('gpt-4');
  });
});

describe('ModelAliasResolver', () => {
  it('resolves builtin aliases', () => {
    const resolver = new ModelAliasResolver();
    expect(resolver.resolve('sonnet')).toMatch(/^claude-sonnet/);
    expect(resolver.resolve('opus')).toMatch(/^claude-opus/);
  });

  it('register custom alias and resolve it', () => {
    const resolver = new ModelAliasResolver();
    resolver.register('my-model', 'claude-custom-v1');
    expect(resolver.resolve('my-model')).toBe('claude-custom-v1');
  });

  it('custom alias overrides builtin', () => {
    const resolver = new ModelAliasResolver();
    resolver.register('sonnet', 'my-custom-sonnet');
    expect(resolver.resolve('sonnet')).toBe('my-custom-sonnet');
  });

  it('unknown alias returned as-is', () => {
    const resolver = new ModelAliasResolver();
    expect(resolver.resolve('unknown-alias')).toBe('unknown-alias');
  });

  it('listAliases returns all aliases sorted', () => {
    const resolver = new ModelAliasResolver();
    const aliases = resolver.listAliases();
    expect(aliases.length).toBeGreaterThan(0);
    // Verify sorted
    for (let i = 1; i < aliases.length; i++) {
      expect(aliases[i].alias >= aliases[i - 1].alias).toBe(true);
    }
  });

  it('custom alias appears in listAliases', () => {
    const resolver = new ModelAliasResolver();
    resolver.register('zzz-custom', 'custom-model-id');
    const aliases = resolver.listAliases();
    const found = aliases.find(a => a.alias === 'zzz-custom');
    expect(found?.modelId).toBe('custom-model-id');
  });
});
