import { describe, it, expect } from 'bun:test';
import { HookExecutor } from './hook_executor.js';

describe('HookExecutor', () => {
  it('executes a simple hook and returns output', async () => {
    const executor = new HookExecutor();
    const result = await executor.execute('echo hello');
    expect(result.exitCode).toBe(0);
    expect(result.stdout.trim()).toBe('hello');
  });

  it('captures stderr separately', async () => {
    const executor = new HookExecutor();
    const result = await executor.execute('echo error >&2; exit 0');
    expect(result.stderr).toBeDefined();
  });

  it('returns non-zero exit code on failure', async () => {
    const executor = new HookExecutor();
    const result = await executor.execute('exit 1');
    expect(result.exitCode).toBe(1);
  });

  it('respects timeout option', async () => {
    const executor = new HookExecutor();
    const result = await executor.execute('sleep 10', { timeoutMs: 100 });
    expect(result.timedOut).toBe(true);
  });

  it('injects environment variables', async () => {
    const executor = new HookExecutor();
    const result = await executor.execute('echo $TEST_VAR', { env: { TEST_VAR: 'hello123' } });
    expect(result.stdout.trim()).toBe('hello123');
  });
});
