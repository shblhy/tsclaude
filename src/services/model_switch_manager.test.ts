/**
 * TDD: ModelSwitchManager - 运行时模型切换管理器测试
 *
 * 对应 Claude Code 中模型切换逻辑：
 * - /model 命令切换模型
 * - 模型别名解析（sonnet → claude-sonnet-4-x）
 * - 切换历史记录
 * - 切换前后的 token 计数器重置
 *
 * 运行: npx tsx --test src/services/model_switch_manager.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { ModelSwitchManager } from './model_switch_manager.js';

describe('ModelSwitchManager', () => {
  let manager: ModelSwitchManager;

  beforeEach(() => {
    manager = new ModelSwitchManager({
      defaultModel: 'claude-sonnet-4-5',
      availableModels: [
        'claude-opus-4-5',
        'claude-sonnet-4-5',
        'claude-haiku-4-5',
      ],
    });
  });

  describe('getCurrentModel', () => {
    it('should return default model initially', () => {
      assert.equal(manager.getCurrentModel(), 'claude-sonnet-4-5');
    });

    it('should return updated model after switch', () => {
      manager.switchTo('claude-opus-4-5');
      assert.equal(manager.getCurrentModel(), 'claude-opus-4-5');
    });
  });

  describe('switchTo', () => {
    it('should switch to a valid model', () => {
      const result = manager.switchTo('claude-haiku-4-5');
      assert.equal(result.success, true);
      assert.equal(result.model, 'claude-haiku-4-5');
    });

    it('should fail for unknown model', () => {
      const result = manager.switchTo('gpt-4');
      assert.equal(result.success, false);
      assert.ok(result.error);
    });

    it('should not change model on failed switch', () => {
      manager.switchTo('invalid-model');
      assert.equal(manager.getCurrentModel(), 'claude-sonnet-4-5');
    });

    it('should record switch in history', () => {
      manager.switchTo('claude-opus-4-5');
      const history = manager.getHistory();
      assert.equal(history.length, 1);
      assert.equal(history[0].to, 'claude-opus-4-5');
      assert.equal(history[0].from, 'claude-sonnet-4-5');
    });

    it('should not record failed switches in history', () => {
      manager.switchTo('invalid-model');
      assert.equal(manager.getHistory().length, 0);
    });
  });

  describe('resolveAlias', () => {
    it('should resolve "sonnet" alias to full model name', () => {
      const resolved = manager.resolveAlias('sonnet');
      assert.ok(resolved.includes('sonnet'));
    });

    it('should resolve "opus" alias', () => {
      const resolved = manager.resolveAlias('opus');
      assert.ok(resolved.includes('opus'));
    });

    it('should resolve "haiku" alias', () => {
      const resolved = manager.resolveAlias('haiku');
      assert.ok(resolved.includes('haiku'));
    });

    it('should return input unchanged if no alias matches', () => {
      const resolved = manager.resolveAlias('claude-opus-4-5');
      assert.equal(resolved, 'claude-opus-4-5');
    });
  });

  describe('switchByAlias', () => {
    it('should switch using short alias', () => {
      const result = manager.switchByAlias('opus');
      assert.equal(result.success, true);
      assert.ok(manager.getCurrentModel().includes('opus'));
    });

    it('should fail for unknown alias', () => {
      const result = manager.switchByAlias('gpt');
      assert.equal(result.success, false);
    });
  });

  describe('getHistory', () => {
    it('should return empty history initially', () => {
      assert.equal(manager.getHistory().length, 0);
    });

    it('should record multiple switches', () => {
      manager.switchTo('claude-opus-4-5');
      manager.switchTo('claude-haiku-4-5');
      assert.equal(manager.getHistory().length, 2);
    });

    it('should include timestamps in history entries', () => {
      manager.switchTo('claude-opus-4-5');
      const entry = manager.getHistory()[0];
      assert.ok(entry.timestamp instanceof Date);
    });
  });

  describe('getAvailableModels', () => {
    it('should return all available models', () => {
      const models = manager.getAvailableModels();
      assert.equal(models.length, 3);
      assert.ok(models.includes('claude-opus-4-5'));
    });
  });

  describe('reset', () => {
    it('should restore default model', () => {
      manager.switchTo('claude-opus-4-5');
      manager.reset();
      assert.equal(manager.getCurrentModel(), 'claude-sonnet-4-5');
    });

    it('should clear switch history on reset', () => {
      manager.switchTo('claude-opus-4-5');
      manager.reset();
      assert.equal(manager.getHistory().length, 0);
    });
  });
});
