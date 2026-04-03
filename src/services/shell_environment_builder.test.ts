/**
 * TDD: ShellEnvironmentBuilder - Shell 环境构建器
 *
 * 对应 Claude Code 的 shell_task.ts：
 * - 为 Bash 工具执行构建安全的环境变量集合
 * - 继承父进程部分环境变量（白名单）
 * - 注入 Claude Code 特有变量（CLAUDE_CODE=1 等）
 * - 过滤敏感变量（API keys、tokens 等）
 * - 支持自定义覆盖变量
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ShellEnvironmentBuilder } from './shell_environment_builder.js';

describe('ShellEnvironmentBuilder', () => {
  describe('build', () => {
    it('returns an object with string values', () => {
      const builder = new ShellEnvironmentBuilder();
      const env = builder.build();
      assert.ok(typeof env === 'object');
      for (const val of Object.values(env)) {
        assert.ok(typeof val === 'string');
      }
    });

    it('includes CLAUDE_CODE marker variable', () => {
      const builder = new ShellEnvironmentBuilder();
      const env = builder.build();
      assert.equal(env['CLAUDE_CODE'], '1');
    });

    it('includes standard PATH from process env', () => {
      const builder = new ShellEnvironmentBuilder({ inheritPath: true });
      const env = builder.build();
      assert.ok(env['PATH'] !== undefined);
    });

    it('excludes PATH when inheritPath is false', () => {
      const builder = new ShellEnvironmentBuilder({ inheritPath: false });
      const env = builder.build();
      assert.equal(env['PATH'], undefined);
    });
  });

  describe('sensitive variable filtering', () => {
    it('strips ANTHROPIC_API_KEY', () => {
      const builder = new ShellEnvironmentBuilder({
        baseEnv: { ANTHROPIC_API_KEY: 'sk-secret', HOME: '/home/user' },
      });
      const env = builder.build();
      assert.equal(env['ANTHROPIC_API_KEY'], undefined);
    });

    it('strips OPENAI_API_KEY', () => {
      const builder = new ShellEnvironmentBuilder({
        baseEnv: { OPENAI_API_KEY: 'sk-secret', HOME: '/home/user' },
      });
      const env = builder.build();
      assert.equal(env['OPENAI_API_KEY'], undefined);
    });

    it('strips variables matching *_TOKEN pattern', () => {
      const builder = new ShellEnvironmentBuilder({
        baseEnv: { GITHUB_TOKEN: 'ghp_secret', PATH: '/usr/bin' },
      });
      const env = builder.build();
      assert.equal(env['GITHUB_TOKEN'], undefined);
    });

    it('strips AWS credentials', () => {
      const builder = new ShellEnvironmentBuilder({
        baseEnv: {
          AWS_ACCESS_KEY_ID: 'AKIA...',
          AWS_SECRET_ACCESS_KEY: 'secret',
          HOME: '/home/user',
        },
      });
      const env = builder.build();
      assert.equal(env['AWS_ACCESS_KEY_ID'], undefined);
      assert.equal(env['AWS_SECRET_ACCESS_KEY'], undefined);
    });

    it('keeps HOME and USER', () => {
      const builder = new ShellEnvironmentBuilder({
        baseEnv: { HOME: '/home/user', USER: 'alice', ANTHROPIC_API_KEY: 'sk' },
      });
      const env = builder.build();
      assert.equal(env['HOME'], '/home/user');
      assert.equal(env['USER'], 'alice');
    });
  });

  describe('override', () => {
    it('applies custom overrides on top of base env', () => {
      const builder = new ShellEnvironmentBuilder({
        baseEnv: { MY_VAR: 'original' },
        overrides: { MY_VAR: 'overridden', EXTRA: 'value' },
      });
      const env = builder.build();
      assert.equal(env['MY_VAR'], 'overridden');
      assert.equal(env['EXTRA'], 'value');
    });

    it('overrides are applied after filtering', () => {
      const builder = new ShellEnvironmentBuilder({
        overrides: { ANTHROPIC_API_KEY: 'injected' },
      });
      const env = builder.build();
      // overrides bypass sensitive filter (intentional injection for sub-agents)
      assert.equal(env['ANTHROPIC_API_KEY'], 'injected');
    });
  });

  describe('getSensitiveKeys', () => {
    it('returns list of filtered key names', () => {
      const builder = new ShellEnvironmentBuilder({
        baseEnv: { ANTHROPIC_API_KEY: 'sk', HOME: '/home/user', GITHUB_TOKEN: 'ghp' },
      });
      const sensitive = builder.getSensitiveKeys();
      assert.ok(sensitive.includes('ANTHROPIC_API_KEY'));
      assert.ok(sensitive.includes('GITHUB_TOKEN'));
      assert.ok(!sensitive.includes('HOME'));
    });
  });
});
