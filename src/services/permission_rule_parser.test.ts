import { describe, it, expect } from 'vitest';
import {
  permissionRuleValueFromString,
  permissionRuleValueToString,
  escapeRuleContent,
  unescapeRuleContent,
} from './permission_rule_parser.js';

describe('PermissionRuleParser', () => {
  describe('permissionRuleValueFromString', () => {
    it('parses tool-only rule (no parentheses)', () => {
      const result = permissionRuleValueFromString('Bash');
      expect(result).toEqual({ toolName: 'Bash' });
    });

    it('parses tool with content', () => {
      const result = permissionRuleValueFromString('Bash(npm install)');
      expect(result).toEqual({ toolName: 'Bash', ruleContent: 'npm install' });
    });

    it('parses empty parens as tool-level rule', () => {
      const result = permissionRuleValueFromString('Bash()');
      expect(result).toEqual({ toolName: 'Bash' });
    });

    it('parses wildcard parens as tool-level rule', () => {
      const result = permissionRuleValueFromString('Bash(*)');
      expect(result).toEqual({ toolName: 'Bash' });
    });

    it('parses Read tool with path', () => {
      const result = permissionRuleValueFromString('Read(/home/user/*)');
      expect(result).toEqual({ toolName: 'Read', ruleContent: '/home/user/*' });
    });

    it('handles escaped parens in content', () => {
      const result = permissionRuleValueFromString('Bash(echo \\(hello\\))');
      expect(result).toEqual({ toolName: 'Bash', ruleContent: 'echo (hello)' });
    });

    it('handles escaped backslash in content', () => {
      const result = permissionRuleValueFromString('Bash(path\\\\to\\\\file)');
      expect(result).toEqual({ toolName: 'Bash', ruleContent: 'path\\to\\file' });
    });

    it('returns toolName=original when close paren is missing', () => {
      const result = permissionRuleValueFromString('Bash(npm install');
      expect(result).toEqual({ toolName: 'Bash(npm install' });
    });

    it('returns toolName=original when close paren not at end', () => {
      const result = permissionRuleValueFromString('Bash(npm)extra');
      expect(result).toEqual({ toolName: 'Bash(npm)extra' });
    });

    it('returns toolName=original when tool name is empty', () => {
      const result = permissionRuleValueFromString('(content)');
      expect(result).toEqual({ toolName: '(content)' });
    });

    it('parses tool name with spaces in content', () => {
      const result = permissionRuleValueFromString('Bash(git commit -m "fix bug")');
      expect(result).toEqual({ toolName: 'Bash', ruleContent: 'git commit -m "fix bug"' });
    });
  });

  describe('permissionRuleValueToString', () => {
    it('serializes tool-only rule', () => {
      expect(permissionRuleValueToString({ toolName: 'Bash' })).toBe('Bash');
    });

    it('serializes tool with content', () => {
      expect(permissionRuleValueToString({ toolName: 'Bash', ruleContent: 'npm install' }))
        .toBe('Bash(npm install)');
    });

    it('escapes special characters in content', () => {
      expect(permissionRuleValueToString({ toolName: 'Bash', ruleContent: 'echo (hello)' }))
        .toBe('Bash(echo \\(hello\\))');
    });

    it('escapes backslash in content', () => {
      expect(permissionRuleValueToString({ toolName: 'Bash', ruleContent: 'path\\to\\file' }))
        .toBe('Bash(path\\\\to\\\\file)');
    });

    it('serializes Read with path content', () => {
      expect(permissionRuleValueToString({ toolName: 'Read', ruleContent: '/home/user/*' }))
        .toBe('Read(/home/user/*)');
    });
  });

  describe('round-trip', () => {
    it('parse then serialize returns original', () => {
      const original = 'Bash(npm install --save)';
      const parsed = permissionRuleValueFromString(original);
      const serialized = permissionRuleValueToString(parsed);
      expect(serialized).toBe(original);
    });

    it('round-trip with escaped content', () => {
      const original = 'Bash(echo \\(hello\\))';
      const parsed = permissionRuleValueFromString(original);
      const serialized = permissionRuleValueToString(parsed);
      expect(serialized).toBe(original);
    });
  });

  describe('escapeRuleContent / unescapeRuleContent', () => {
    it('escapes and unescapes parens', () => {
      const input = 'echo (hello) and (world)';
      const escaped = escapeRuleContent(input);
      const unescaped = unescapeRuleContent(escaped);
      expect(escaped).toBe('echo \\(hello\\) and \\(world\\)');
      expect(unescaped).toBe(input);
    });

    it('escapes and unescapes backslash', () => {
      const input = 'path\\to\\file';
      const escaped = escapeRuleContent(input);
      const unescaped = unescapeRuleContent(escaped);
      expect(escaped).toBe('path\\\\to\\\\file');
      expect(unescaped).toBe(input);
    });

    it('handles empty string', () => {
      expect(escapeRuleContent('')).toBe('');
      expect(unescapeRuleContent('')).toBe('');
    });

    it('handles string with no special chars', () => {
      const input = 'npm install express';
      expect(escapeRuleContent(input)).toBe(input);
      expect(unescapeRuleContent(input)).toBe(input);
    });
  });
});
