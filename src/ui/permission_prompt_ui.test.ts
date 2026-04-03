/**
 * TDD: PermissionPromptUI - 权限询问终端 UI 组件测试
 *
 * 对应 Claude Code 中 PermissionDialog 组件：
 * - 格式化权限询问消息
 * - 支持 yes/no/always/never 选项
 * - 记录用户选择
 * - 永久允许/拒绝的规则生成
 *
 * 运行: npx tsx --test src/ui/permission_prompt_ui.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { PermissionPromptUI, PermissionChoice } from './permission_prompt_ui.js';

describe('PermissionPromptUI', () => {
  let ui: PermissionPromptUI;

  beforeEach(() => {
    ui = new PermissionPromptUI();
  });

  describe('formatPrompt', () => {
    it('should format a basic permission prompt message', () => {
      const msg = ui.formatPrompt({
        toolName: 'Bash',
        command: 'rm -rf /tmp/test',
        description: 'Delete temporary files',
      });
      assert.ok(msg.includes('Bash'));
      assert.ok(msg.includes('rm -rf /tmp/test'));
    });

    it('should include available choices in the prompt', () => {
      const msg = ui.formatPrompt({
        toolName: 'Bash',
        command: 'ls /tmp',
        description: 'List files',
      });
      assert.ok(msg.includes('y') || msg.includes('yes') || msg.includes('Yes'));
      assert.ok(msg.includes('n') || msg.includes('no') || msg.includes('No'));
    });

    it('should include description if provided', () => {
      const msg = ui.formatPrompt({
        toolName: 'Write',
        command: '/etc/hosts',
        description: 'Modify hosts file',
      });
      assert.ok(msg.includes('Modify hosts file'));
    });
  });

  describe('parseChoice', () => {
    it('should parse "y" as allow once', () => {
      assert.equal(ui.parseChoice('y'), 'allow_once');
    });

    it('should parse "yes" as allow once', () => {
      assert.equal(ui.parseChoice('yes'), 'allow_once');
    });

    it('should parse "n" as deny', () => {
      assert.equal(ui.parseChoice('n'), 'deny');
    });

    it('should parse "no" as deny', () => {
      assert.equal(ui.parseChoice('no'), 'deny');
    });

    it('should parse "a" as allow always', () => {
      assert.equal(ui.parseChoice('a'), 'allow_always');
    });

    it('should parse "always" as allow always', () => {
      assert.equal(ui.parseChoice('always'), 'allow_always');
    });

    it('should parse "d" as deny always', () => {
      assert.equal(ui.parseChoice('d'), 'deny_always');
    });

    it('should parse "never" as deny always', () => {
      assert.equal(ui.parseChoice('never'), 'deny_always');
    });

    it('should return null for unknown input', () => {
      assert.equal(ui.parseChoice('xyz'), null);
    });

    it('should be case insensitive', () => {
      assert.equal(ui.parseChoice('YES'), 'allow_once');
      assert.equal(ui.parseChoice('No'), 'deny');
    });
  });

  describe('generateRule', () => {
    it('should generate allow rule for allow_always choice', () => {
      const rule = ui.generateRule('Bash', 'ls /tmp', 'allow_always');
      assert.ok(rule !== null);
      assert.equal(rule!.action, 'allow');
      assert.ok(rule!.pattern.includes('Bash'));
    });

    it('should generate deny rule for deny_always choice', () => {
      const rule = ui.generateRule('Bash', 'rm -rf *', 'deny_always');
      assert.ok(rule !== null);
      assert.equal(rule!.action, 'deny');
    });

    it('should return null for one-time choices', () => {
      assert.equal(ui.generateRule('Bash', 'ls', 'allow_once'), null);
      assert.equal(ui.generateRule('Bash', 'ls', 'deny'), null);
    });
  });

  describe('recordDecision', () => {
    it('should record a permission decision', () => {
      ui.recordDecision('Bash', 'ls /tmp', 'allow_once');
      const history = ui.getDecisionHistory();
      assert.equal(history.length, 1);
    });

    it('should include tool name and choice in record', () => {
      ui.recordDecision('Write', '/etc/hosts', 'deny');
      const history = ui.getDecisionHistory();
      assert.equal(history[0].toolName, 'Write');
      assert.equal(history[0].choice, 'deny');
    });

    it('should record multiple decisions', () => {
      ui.recordDecision('Bash', 'ls', 'allow_once');
      ui.recordDecision('Write', '/tmp/a', 'allow_always');
      assert.equal(ui.getDecisionHistory().length, 2);
    });
  });

  describe('getDecisionHistory', () => {
    it('should return empty history initially', () => {
      assert.equal(ui.getDecisionHistory().length, 0);
    });

    it('should include timestamp in history', () => {
      ui.recordDecision('Bash', 'ls', 'allow_once');
      const entry = ui.getDecisionHistory()[0];
      assert.ok(entry.timestamp instanceof Date);
    });
  });

  describe('getDenialCount', () => {
    it('should count deny decisions', () => {
      ui.recordDecision('Bash', 'rm -rf *', 'deny');
      ui.recordDecision('Bash', 'sudo su', 'deny_always');
      assert.equal(ui.getDenialCount(), 2);
    });

    it('should not count allow decisions', () => {
      ui.recordDecision('Bash', 'ls', 'allow_once');
      assert.equal(ui.getDenialCount(), 0);
    });
  });
});
