/**
 * PermissionRuleEngine 测试
 *
 * 对应 Claude Code 的 shellRuleMatching + dm8/EZK 权限决策逻辑
 * 匹配工具调用是否命中 allow/deny 规则列表
 *
 * 规则格式：
 * - "Bash"            → 匹配所有 Bash 调用
 * - "Bash(npm *)"     → 匹配以 "npm " 开头的 Bash 调用
 * - "Read"            → 匹配所有 Read 调用
 * - "*"              → 匹配所有工具
 */
import { describe, it, expect } from 'vitest';
import { PermissionRuleEngine, PermissionDecision } from './permission_rule_engine.js';

describe('PermissionRuleEngine', () => {
  describe('allow 规则匹配', () => {
    it('完整工具名匹配', () => {
      const engine = new PermissionRuleEngine({ allow: ['Read'], deny: [] });
      expect(engine.check('Read', '')).toBe(PermissionDecision.Allow);
    });

    it('不在 allow 列表中返回 Ask', () => {
      const engine = new PermissionRuleEngine({ allow: ['Read'], deny: [] });
      expect(engine.check('Bash', 'ls')).toBe(PermissionDecision.Ask);
    });

    it('通配符 * 匹配所有工具', () => {
      const engine = new PermissionRuleEngine({ allow: ['*'], deny: [] });
      expect(engine.check('Bash', 'rm file')).toBe(PermissionDecision.Allow);
      expect(engine.check('Read', '')).toBe(PermissionDecision.Allow);
    });

    it('Bash(npm *) 匹配 npm install', () => {
      const engine = new PermissionRuleEngine({ allow: ['Bash(npm install)'], deny: [] });
      expect(engine.check('Bash', 'npm install')).toBe(PermissionDecision.Allow);
    });

    it('Bash(npm *) 不匹配 yarn install', () => {
      const engine = new PermissionRuleEngine({ allow: ['Bash(npm install)'], deny: [] });
      expect(engine.check('Bash', 'yarn install')).toBe(PermissionDecision.Ask);
    });

    it('Bash(npm*) 前缀匹配多个 npm 命令', () => {
      const engine = new PermissionRuleEngine({ allow: ['Bash(npm*)'], deny: [] });
      expect(engine.check('Bash', 'npm install')).toBe(PermissionDecision.Allow);
      expect(engine.check('Bash', 'npm run build')).toBe(PermissionDecision.Allow);
      expect(engine.check('Bash', 'yarn install')).toBe(PermissionDecision.Ask);
    });
  });

  describe('deny 规则优先于 allow', () => {
    it('deny 规则命中时返回 Deny（即使在 allow 中）', () => {
      const engine = new PermissionRuleEngine({
        allow: ['Bash'],
        deny: ['Bash(rm*)'],
      });
      expect(engine.check('Bash', 'rm -rf /')).toBe(PermissionDecision.Deny);
    });

    it('deny 不命中时 allow 生效', () => {
      const engine = new PermissionRuleEngine({
        allow: ['Bash'],
        deny: ['Bash(rm*)'],
      });
      expect(engine.check('Bash', 'ls -la')).toBe(PermissionDecision.Allow);
    });

    it('deny * 拒绝所有工具', () => {
      const engine = new PermissionRuleEngine({
        allow: ['Read', 'Bash'],
        deny: ['*'],
      });
      expect(engine.check('Read', '')).toBe(PermissionDecision.Deny);
      expect(engine.check('Bash', 'ls')).toBe(PermissionDecision.Deny);
    });
  });

  describe('无规则时返回 Ask', () => {
    it('空 allow/deny 列表时返回 Ask', () => {
      const engine = new PermissionRuleEngine({ allow: [], deny: [] });
      expect(engine.check('Bash', 'ls')).toBe(PermissionDecision.Ask);
    });
  });

  describe('规则格式解析', () => {
    it('工具名大小写敏感', () => {
      const engine = new PermissionRuleEngine({ allow: ['read'], deny: [] });
      // 'read' 小写不匹配 'Read' 大写
      expect(engine.check('Read', '')).toBe(PermissionDecision.Ask);
    });

    it('内容匹配时忽略首尾空格', () => {
      const engine = new PermissionRuleEngine({ allow: ['Bash(  npm install  )'], deny: [] });
      expect(engine.check('Bash', 'npm install')).toBe(PermissionDecision.Allow);
    });
  });

  describe('getMatchedRule', () => {
    it('返回命中的规则字符串', () => {
      const engine = new PermissionRuleEngine({ allow: ['Read'], deny: [] });
      const matched = engine.getMatchedRule('Read', '', 'allow');
      expect(matched).toBe('Read');
    });

    it('未命中时返回 null', () => {
      const engine = new PermissionRuleEngine({ allow: [], deny: [] });
      const matched = engine.getMatchedRule('Bash', 'ls', 'allow');
      expect(matched).toBeNull();
    });
  });
});
