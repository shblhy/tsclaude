/**
 * ConfigLayerMerger 单元测试
 * TDD: 先写测试
 *
 * 对应 Claude Code 的六层配置优先级合并系统
 * policySettings → flagSettings → userSettings → projectSettings → localSettings → command
 */
import { describe, it, expect } from 'vitest';
import {
  ConfigLayerMerger,
  ConfigLayer,
  type LayeredConfig,
} from './config_layer_merger.js';

describe('ConfigLayerMerger', () => {
  const merger = new ConfigLayerMerger();

  describe('merge order', () => {
    it('higher priority layers override lower priority layers', () => {
      const config: LayeredConfig = {
        [ConfigLayer.User]: { model: 'claude-3-5-haiku', defaultMode: 'default' },
        [ConfigLayer.Project]: { model: 'claude-3-5-sonnet', defaultMode: 'plan' },
      };
      const result = merger.merge(config);
      // User > Project, so user settings win
      expect(result.model).toBe('claude-3-5-haiku');
      expect(result.defaultMode).toBe('default');
    });

    it('policy layer overrides all other layers', () => {
      const config: LayeredConfig = {
        [ConfigLayer.Policy]: { model: 'claude-opus-4', defaultMode: 'plan' },
        [ConfigLayer.User]: { model: 'claude-haiku', defaultMode: 'default' },
        [ConfigLayer.Command]: { model: 'claude-sonnet', defaultMode: 'bypassPermissions' },
      };
      const result = merger.merge(config);
      expect(result.model).toBe('claude-opus-4');
      expect(result.defaultMode).toBe('plan');
    });

    it('flag layer (command-line args) overrides user settings', () => {
      const config: LayeredConfig = {
        [ConfigLayer.User]: { model: 'haiku', defaultMode: 'default' },
        [ConfigLayer.Flag]: { model: 'sonnet' },
      };
      const result = merger.merge(config);
      // Flag > User
      expect(result.model).toBe('sonnet');
    });

    it('missing layers are skipped', () => {
      const config: LayeredConfig = {
        [ConfigLayer.Project]: { model: 'project-model' },
      };
      const result = merger.merge(config);
      expect(result.model).toBe('project-model');
    });

    it('empty config returns empty object', () => {
      const result = merger.merge({});
      expect(result).toEqual({});
    });
  });

  describe('array merging', () => {
    it('deny rules are accumulated across layers', () => {
      const config: LayeredConfig = {
        [ConfigLayer.Policy]: { deny: ['Bash(rm:*)'] },
        [ConfigLayer.User]: { deny: ['Bash(curl:*)'] },
        [ConfigLayer.Project]: { deny: ['Bash(wget:*)'] },
      };
      const result = merger.merge(config);
      const deny = result.deny as string[];
      expect(deny).toContain('Bash(rm:*)');
      expect(deny).toContain('Bash(curl:*)');
      expect(deny).toContain('Bash(wget:*)');
    });

    it('allow rules are accumulated across layers', () => {
      const config: LayeredConfig = {
        [ConfigLayer.User]: { allow: ['Read', 'Glob'] },
        [ConfigLayer.Project]: { allow: ['Grep'] },
      };
      const result = merger.merge(config);
      const allow = result.allow as string[];
      expect(allow).toContain('Read');
      expect(allow).toContain('Glob');
      expect(allow).toContain('Grep');
    });

    it('deduplicates allow/deny entries', () => {
      const config: LayeredConfig = {
        [ConfigLayer.User]: { deny: ['Bash(rm:*)'] },
        [ConfigLayer.Project]: { deny: ['Bash(rm:*)'] },
      };
      const result = merger.merge(config);
      const deny = result.deny as string[];
      expect(deny.filter(d => d === 'Bash(rm:*)').length).toBe(1);
    });
  });

  describe('scalar override behavior', () => {
    it('null in higher layer does not override lower layer', () => {
      const config: LayeredConfig = {
        [ConfigLayer.User]: { model: null },
        [ConfigLayer.Project]: { model: 'project-model' },
      };
      const result = merger.merge(config);
      expect(result.model).toBe('project-model');
    });

    it('undefined in higher layer does not override lower layer', () => {
      const config: LayeredConfig = {
        [ConfigLayer.User]: { model: undefined },
        [ConfigLayer.Project]: { model: 'project-model' },
      };
      const result = merger.merge(config);
      expect(result.model).toBe('project-model');
    });

    it('false boolean value overrides', () => {
      const config: LayeredConfig = {
        [ConfigLayer.User]: { verbose: false },
        [ConfigLayer.Project]: { verbose: true },
      };
      const result = merger.merge(config);
      expect(result.verbose).toBe(false);
    });
  });

  describe('getLayerValue', () => {
    it('retrieves value from specific layer', () => {
      const config: LayeredConfig = {
        [ConfigLayer.User]: { model: 'user-model' },
        [ConfigLayer.Project]: { model: 'project-model' },
      };
      expect(merger.getLayerValue(config, ConfigLayer.User, 'model')).toBe('user-model');
      expect(merger.getLayerValue(config, ConfigLayer.Project, 'model')).toBe('project-model');
    });

    it('returns undefined for missing key', () => {
      const config: LayeredConfig = {
        [ConfigLayer.User]: { model: 'user-model' },
      };
      expect(merger.getLayerValue(config, ConfigLayer.User, 'nonexistent')).toBeUndefined();
    });
  });

  describe('getMergeTrace', () => {
    it('shows which layer provided each key', () => {
      const config: LayeredConfig = {
        [ConfigLayer.Policy]: { defaultMode: 'plan' },
        [ConfigLayer.User]: { model: 'claude-haiku' },
      };
      const trace = merger.getMergeTrace(config);
      expect(trace['defaultMode']).toBe(ConfigLayer.Policy);
      expect(trace['model']).toBe(ConfigLayer.User);
    });
  });
});
