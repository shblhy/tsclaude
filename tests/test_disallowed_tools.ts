/**
 * 测试 --disallowedTools CLI 标志（工具黑名单）
 *
 * 对称于 --allowedTools（白名单），实现工具禁用功能
 */
import * as assert from 'node:assert';
import { describe, it } from 'node:test';

describe('PermissionChecker disallowedTools', () => {
  it('should block tools in disallowedTools list', async () => {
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
      disallowedTools: ['Bash'],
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
    const result = checker.check(bashTool, { command: 'ls' });
    assert.strictEqual(result.needAsk, true);
    assert.ok(result.description.includes('禁用') || result.description.includes('disallowed'));
  });

  it('should block even read-only tools if disallowed', async () => {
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
      disallowedTools: ['WebFetch'],
    };
    const checker = new PermissionChecker(config);

    const fetchTool = {
      name: 'WebFetch',
      description: 'test',
      inputSchema: {},
      isReadOnly: () => true,
      isConcurrencySafe: () => true,
      execute: () => ({ content: '', isError: false }),
    };
    const result = checker.check(fetchTool, {});
    assert.strictEqual(result.needAsk, true);
    assert.ok(result.description.includes('禁用') || result.description.includes('disallowed'));
  });

  it('should allow tools not in disallowedTools', async () => {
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
      disallowedTools: ['Bash'],
    };
    const checker = new PermissionChecker(config);

    const readTool = {
      name: 'Read',
      description: 'test',
      inputSchema: {},
      isReadOnly: () => true,
      isConcurrencySafe: () => true,
      execute: () => ({ content: '', isError: false }),
    };
    const result = checker.check(readTool, {});
    assert.strictEqual(result.needAsk, false);
  });

  it('should work with empty disallowedTools', async () => {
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
      disallowedTools: [] as string[],
    };
    const checker = new PermissionChecker(config);

    const readTool = {
      name: 'Read',
      description: 'test',
      inputSchema: {},
      isReadOnly: () => true,
      isConcurrencySafe: () => true,
      execute: () => ({ content: '', isError: false }),
    };
    const result = checker.check(readTool, {});
    assert.strictEqual(result.needAsk, false);
  });

  it('disallowedTools should override allowedTools', async () => {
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
      disallowedTools: ['Bash'],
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
    const result = checker.check(bashTool, {});
    // Disallow should win over allow
    assert.strictEqual(result.needAsk, true);
  });
});

describe('parseDisallowedTools', () => {
  it('should parse comma-separated tool names', async () => {
    const { parseAllowedTools } = await import('../src/tools/permissions.js');
    // Reuse same parser
    const result = parseAllowedTools('Bash,WebFetch');
    assert.deepStrictEqual(result, ['Bash', 'WebFetch']);
  });
});
