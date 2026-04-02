/**
 * 测试 --allowedTools 和权限模式 CLI 标志
 *
 * 对应 Claude Code 的 --allowedTools 和 --dangerously-skip-permissions
 */
import * as assert from 'node:assert';
import { describe, it } from 'node:test';

// ── PermissionChecker 的 allowedTools 支持 ──────────────────────

describe('PermissionChecker allowedTools', () => {
  it('should auto-allow tools in allowedTools list', async () => {
    const { PermissionChecker } = await import('../src/tools/permissions.js');
    const config = {
      model: 'test',
      cwd: '/tmp',
      maxTurns: 10,
      permissionMode: 'default' as const,
      noTools: false,
      mcpServers: {},
      autoCompactThreshold: 80000,
      verbose: false,
      hooks: {},
      allowedTools: ['Bash', 'Write'],
    };
    const checker = new PermissionChecker(config);

    // Mock tool
    const bashTool = {
      name: 'Bash',
      description: 'test',
      inputSchema: {},
      isReadOnly: () => false,
      isConcurrencySafe: () => false,
      execute: () => ({ content: '', isError: false }),
    };
    const result = checker.check(bashTool, { command: 'ls' });
    assert.strictEqual(result.needAsk, false, 'Bash should be auto-allowed');
  });

  it('should still ask for tools not in allowedTools', async () => {
    const { PermissionChecker } = await import('../src/tools/permissions.js');
    const config = {
      model: 'test',
      cwd: '/tmp',
      maxTurns: 10,
      permissionMode: 'default' as const,
      noTools: false,
      mcpServers: {},
      autoCompactThreshold: 80000,
      verbose: false,
      hooks: {},
      allowedTools: ['Bash'],
    };
    const checker = new PermissionChecker(config);

    const writeTool = {
      name: 'Write',
      description: 'test',
      inputSchema: {},
      isReadOnly: () => false,
      isConcurrencySafe: () => false,
      execute: () => ({ content: '', isError: false }),
      describeAction: () => 'Write file',
    };
    const result = checker.check(writeTool, { file_path: '/tmp/test.txt' });
    assert.strictEqual(result.needAsk, true, 'Write should still require permission');
  });

  it('should work with empty allowedTools', async () => {
    const { PermissionChecker } = await import('../src/tools/permissions.js');
    const config = {
      model: 'test',
      cwd: '/tmp',
      maxTurns: 10,
      permissionMode: 'default' as const,
      noTools: false,
      mcpServers: {},
      autoCompactThreshold: 80000,
      verbose: false,
      hooks: {},
      allowedTools: [] as string[],
    };
    const checker = new PermissionChecker(config);

    const writeTool = {
      name: 'Write',
      description: 'test',
      inputSchema: {},
      isReadOnly: () => false,
      isConcurrencySafe: () => false,
      execute: () => ({ content: '', isError: false }),
      describeAction: () => 'Write file',
    };
    const result = checker.check(writeTool, {});
    assert.strictEqual(result.needAsk, true);
  });

  it('should work without allowedTools (undefined)', async () => {
    const { PermissionChecker } = await import('../src/tools/permissions.js');
    const config = {
      model: 'test',
      cwd: '/tmp',
      maxTurns: 10,
      permissionMode: 'default' as const,
      noTools: false,
      mcpServers: {},
      autoCompactThreshold: 80000,
      verbose: false,
      hooks: {},
    };
    const checker = new PermissionChecker(config);

    const editTool = {
      name: 'Edit',
      description: 'test',
      inputSchema: {},
      isReadOnly: () => false,
      isConcurrencySafe: () => false,
      execute: () => ({ content: '', isError: false }),
      describeAction: () => 'Edit file',
    };
    const result = checker.check(editTool, {});
    assert.strictEqual(result.needAsk, true);
  });
});

// ── bypassPermissions 模式 ──────────────────────────────────────

describe('PermissionChecker bypassPermissions', () => {
  it('should skip all permission checks', async () => {
    const { PermissionChecker } = await import('../src/tools/permissions.js');
    const config = {
      model: 'test',
      cwd: '/tmp',
      maxTurns: 10,
      permissionMode: 'bypassPermissions' as const,
      noTools: false,
      mcpServers: {},
      autoCompactThreshold: 80000,
      verbose: false,
      hooks: {},
    };
    const checker = new PermissionChecker(config);

    const bashTool = {
      name: 'Bash',
      description: 'test',
      inputSchema: {},
      isReadOnly: () => false,
      isConcurrencySafe: () => false,
      execute: () => ({ content: '', isError: false }),
    };
    const result = checker.check(bashTool, { command: 'rm -rf /' });
    assert.strictEqual(result.needAsk, false);
  });
});

// ── parseAllowedTools ───────────────────────────────────────────

describe('parseAllowedTools', () => {
  it('should parse comma-separated tool names', async () => {
    const { parseAllowedTools } = await import('../src/tools/permissions.js');
    const result = parseAllowedTools('Bash,Write,Edit');
    assert.deepStrictEqual(result, ['Bash', 'Write', 'Edit']);
  });

  it('should trim whitespace', async () => {
    const { parseAllowedTools } = await import('../src/tools/permissions.js');
    const result = parseAllowedTools(' Bash , Write ');
    assert.deepStrictEqual(result, ['Bash', 'Write']);
  });

  it('should handle single tool', async () => {
    const { parseAllowedTools } = await import('../src/tools/permissions.js');
    assert.deepStrictEqual(parseAllowedTools('Bash'), ['Bash']);
  });

  it('should return empty for empty string', async () => {
    const { parseAllowedTools } = await import('../src/tools/permissions.js');
    assert.deepStrictEqual(parseAllowedTools(''), []);
  });

  it('should filter empty entries', async () => {
    const { parseAllowedTools } = await import('../src/tools/permissions.js');
    assert.deepStrictEqual(parseAllowedTools('Bash,,Write,'), ['Bash', 'Write']);
  });
});
