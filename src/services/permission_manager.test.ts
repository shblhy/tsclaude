/**
 * TDD: PermissionManager 测试
 *
 * 覆盖：
 * - 构造函数从不存在的文件加载得到空规则
 * - addRule allow/deny 添加规则
 * - addRule 重复添加返回 false
 * - removeRule 从 allow 和 deny 中删除
 * - removeRule 不存在的规则返回 false
 * - getRules 返回副本不影响内部状态
 * - reset 清空所有规则
 * - save 持久化到文件，保留现有字段
 * - 构造函数从已有文件加载规则
 * - formatSummary 输出包含模式和规则信息
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { PermissionManager } from './permission_manager';

let tmpDir: string;
let settingsPath: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pm-test-'));
  settingsPath = path.join(tmpDir, 'settings.json');
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('PermissionManager constructor', () => {
  it('loads empty rules when settings file does not exist', () => {
    const pm = new PermissionManager(settingsPath);
    const rules = pm.getRules();
    expect(rules.allow).toEqual([]);
    expect(rules.deny).toEqual([]);
  });

  it('loads existing rules from settings file', () => {
    fs.writeFileSync(settingsPath, JSON.stringify({
      permissions: {
        allow: ['Read'],
        deny: ['Bash(rm:*)'],
      },
    }));
    const pm = new PermissionManager(settingsPath);
    const rules = pm.getRules();
    expect(rules.allow).toContain('Read');
    expect(rules.deny).toContain('Bash(rm:*)');
  });

  it('handles settings file with no permissions key', () => {
    fs.writeFileSync(settingsPath, JSON.stringify({ other: 'field' }));
    const pm = new PermissionManager(settingsPath);
    const rules = pm.getRules();
    expect(rules.allow).toEqual([]);
    expect(rules.deny).toEqual([]);
  });
});

describe('PermissionManager.addRule', () => {
  it('adds an allow rule and returns true', () => {
    const pm = new PermissionManager(settingsPath);
    const result = pm.addRule('allow', 'Read');
    expect(result).toBe(true);
    expect(pm.getRules().allow).toContain('Read');
  });

  it('adds a deny rule and returns true', () => {
    const pm = new PermissionManager(settingsPath);
    const result = pm.addRule('deny', 'Bash(rm:*)');
    expect(result).toBe(true);
    expect(pm.getRules().deny).toContain('Bash(rm:*)');
  });

  it('returns false when adding duplicate allow rule', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('allow', 'Read');
    const result = pm.addRule('allow', 'Read');
    expect(result).toBe(false);
    expect(pm.getRules().allow.filter(r => r === 'Read').length).toBe(1);
  });

  it('returns false when adding duplicate deny rule', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('deny', 'Bash(rm:*)');
    const result = pm.addRule('deny', 'Bash(rm:*)');
    expect(result).toBe(false);
  });
});

describe('PermissionManager.removeRule', () => {
  it('removes an allow rule and returns true', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('allow', 'Read');
    const result = pm.removeRule('Read');
    expect(result).toBe(true);
    expect(pm.getRules().allow).not.toContain('Read');
  });

  it('removes a deny rule and returns true', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('deny', 'Bash(rm:*)');
    const result = pm.removeRule('Bash(rm:*)');
    expect(result).toBe(true);
    expect(pm.getRules().deny).not.toContain('Bash(rm:*)');
  });

  it('returns false when rule does not exist', () => {
    const pm = new PermissionManager(settingsPath);
    const result = pm.removeRule('NonExistent');
    expect(result).toBe(false);
  });

  it('removes from both allow and deny if present in both', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('allow', 'Glob');
    pm.addRule('deny', 'Glob');
    pm.removeRule('Glob');
    expect(pm.getRules().allow).not.toContain('Glob');
    expect(pm.getRules().deny).not.toContain('Glob');
  });
});

describe('PermissionManager.getRules', () => {
  it('returns a copy - mutations do not affect internal state', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('allow', 'Read');
    const rules = pm.getRules();
    rules.allow.push('Mutated');
    expect(pm.getRules().allow).not.toContain('Mutated');
  });
});

describe('PermissionManager.reset', () => {
  it('clears all rules', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('allow', 'Read');
    pm.addRule('deny', 'Bash(rm:*)');
    pm.reset();
    const rules = pm.getRules();
    expect(rules.allow).toEqual([]);
    expect(rules.deny).toEqual([]);
  });
});

describe('PermissionManager.save', () => {
  it('persists rules to file', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('allow', 'Read');
    pm.addRule('deny', 'Bash(rm:*)');
    pm.save();

    const saved = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
    expect(saved.permissions.allow).toContain('Read');
    expect(saved.permissions.deny).toContain('Bash(rm:*)');
  });

  it('preserves other settings fields when saving', () => {
    fs.writeFileSync(settingsPath, JSON.stringify({ model: 'claude-sonnet', other: 42 }));
    const pm = new PermissionManager(settingsPath);
    pm.addRule('allow', 'Glob');
    pm.save();

    const saved = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
    expect(saved.model).toBe('claude-sonnet');
    expect(saved.other).toBe(42);
    expect(saved.permissions.allow).toContain('Glob');
  });

  it('creates directory if it does not exist', () => {
    const nestedPath = path.join(tmpDir, 'nested', 'dir', 'settings.json');
    const pm = new PermissionManager(nestedPath);
    pm.addRule('allow', 'Read');
    pm.save();
    expect(fs.existsSync(nestedPath)).toBe(true);
  });

  it('loaded after save restores same rules', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('allow', 'Read');
    pm.addRule('deny', 'Write');
    pm.save();

    const pm2 = new PermissionManager(settingsPath);
    const rules = pm2.getRules();
    expect(rules.allow).toContain('Read');
    expect(rules.deny).toContain('Write');
  });
});

describe('PermissionManager.formatSummary', () => {
  it('includes mode name in output', () => {
    const pm = new PermissionManager(settingsPath);
    const summary = pm.formatSummary('default');
    expect(summary).toContain('default');
  });

  it('shows allow rules when present', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('allow', 'Read');
    const summary = pm.formatSummary('default');
    expect(summary).toContain('Read');
  });

  it('shows deny rules when present', () => {
    const pm = new PermissionManager(settingsPath);
    pm.addRule('deny', 'Bash(rm:*)');
    const summary = pm.formatSummary('default');
    expect(summary).toContain('Bash(rm:*)');
  });

  it('indicates no allow rules when empty', () => {
    const pm = new PermissionManager(settingsPath);
    const summary = pm.formatSummary('default');
    expect(summary).toMatch(/allow.*无|无.*allow/i);
  });
});
