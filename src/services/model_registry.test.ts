/**
 * TDD: ModelRegistry 模型注册表测试
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  ModelRegistry,
  resolveModelName,
  getContextWindow,
  isValidModel,
  listModels,
} from './model_registry.js';

describe('ModelRegistry', () => {
  let registry: ModelRegistry;

  beforeEach(() => {
    registry = new ModelRegistry();
  });

  it('lists built-in models', () => {
    const models = registry.list();
    expect(models.length).toBeGreaterThan(0);
  });

  it('resolves exact model id', () => {
    expect(registry.resolve('claude-sonnet-4-6')).toBe('claude-sonnet-4-6');
  });

  it('resolves alias to canonical id', () => {
    expect(registry.resolve('sonnet')).toBe('claude-sonnet-4-6');
    expect(registry.resolve('opus')).toBe('claude-opus-4-6');
    expect(registry.resolve('haiku')).toBe('claude-haiku-4-5');
  });

  it('resolve is case-insensitive', () => {
    expect(registry.resolve('SONNET')).toBe('claude-sonnet-4-6');
    expect(registry.resolve('Haiku')).toBe('claude-haiku-4-5');
  });

  it('resolves prefix to model id', () => {
    const resolved = registry.resolve('claude-sonnet');
    expect(resolved).toContain('claude-sonnet');
  });

  it('returns original name for unknown model', () => {
    expect(registry.resolve('unknown-model-xyz')).toBe('unknown-model-xyz');
  });

  it('getModel returns model info', () => {
    const model = registry.getModel('sonnet');
    expect(model).toBeDefined();
    expect(model!.id).toBe('claude-sonnet-4-6');
    expect(model!.contextWindow).toBeGreaterThan(0);
    expect(model!.maxOutputTokens).toBeGreaterThan(0);
  });

  it('getModel returns undefined for unknown', () => {
    expect(registry.getModel('unknown-xyz')).toBeUndefined();
  });

  it('getContextWindow returns known model limit', () => {
    const limit = registry.getContextWindow('sonnet');
    expect(limit).toBe(200000);
  });

  it('can register and resolve custom model', () => {
    registry.addModel({
      id: 'custom-model-v1',
      name: 'Custom Model',
      contextWindow: 100000,
      maxOutputTokens: 4096,
      aliases: ['custom'],
    });
    expect(registry.resolve('custom')).toBe('custom-model-v1');
    expect(registry.getContextWindow('custom-model-v1')).toBe(100000);
  });
});

describe('standalone model functions', () => {
  it('resolveModelName resolves aliases', () => {
    expect(resolveModelName('sonnet')).toBe('claude-sonnet-4-6');
  });

  it('getContextWindow returns limit', () => {
    expect(getContextWindow('claude-sonnet-4-6')).toBe(200000);
  });

  it('getContextWindow returns default for unknown', () => {
    expect(getContextWindow('totally-unknown-model')).toBe(200000); // default
  });

  it('isValidModel returns true for known models', () => {
    expect(isValidModel('claude-sonnet-4-6')).toBe(true);
    expect(isValidModel('sonnet')).toBe(true);
    expect(isValidModel('haiku')).toBe(true);
  });

  it('isValidModel returns false for unknown', () => {
    expect(isValidModel('not-a-real-model')).toBe(false);
  });

  it('listModels returns array of model infos', () => {
    const models = listModels();
    expect(Array.isArray(models)).toBe(true);
    expect(models.length).toBeGreaterThan(0);
    expect(models[0]).toHaveProperty('id');
    expect(models[0]).toHaveProperty('contextWindow');
  });
});
