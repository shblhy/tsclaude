import { describe, it } from 'node:test';
import * as assert from 'node:assert';
import { PermissionSystem } from './permission_system.js';

describe('PermissionSystem', () => {
  it('should allow tool by default in auto mode', async () => {
    const system = new PermissionSystem({ mode: 'auto' });
    const result = await system.checkPermission('Read', { path: '/tmp/test.txt' });
    assert.strictEqual(result.allowed, true);
  });

  it('should deny all tools in deny mode', async () => {
    const system = new PermissionSystem({ mode: 'deny' });
    const result = await system.checkPermission('Bash', { command: 'ls' });
    assert.strictEqual(result.allowed, false);
  });

  it('should allow whitelisted tools', async () => {
    const system = new PermissionSystem({ mode: 'whitelist', allowedTools: ['Read', 'Write'] });

    const readResult = await system.checkPermission('Read', {});
    assert.strictEqual(readResult.allowed, true);

    const bashResult = await system.checkPermission('Bash', {});
    assert.strictEqual(bashResult.allowed, false);
  });

  it('should deny blacklisted tools', async () => {
    const system = new PermissionSystem({ mode: 'auto', deniedTools: ['Bash'] });

    const bashResult = await system.checkPermission('Bash', {});
    assert.strictEqual(bashResult.allowed, false);

    const readResult = await system.checkPermission('Read', {});
    assert.strictEqual(readResult.allowed, true);
  });

  it('should use custom validator', async () => {
    const system = new PermissionSystem({
      mode: 'auto',
      validator: async (tool, input) => {
        if (tool === 'Bash' && input.command?.includes('rm')) {
          return { allowed: false, reason: 'Dangerous command' };
        }
        return { allowed: true };
      }
    });

    const safeResult = await system.checkPermission('Bash', { command: 'ls' });
    assert.strictEqual(safeResult.allowed, true);

    const dangerResult = await system.checkPermission('Bash', { command: 'rm -rf /' });
    assert.strictEqual(dangerResult.allowed, false);
    assert.strictEqual(dangerResult.reason, 'Dangerous command');
  });

  it('should track permission history', async () => {
    const system = new PermissionSystem({ mode: 'auto' });

    await system.checkPermission('Read', { path: '/tmp/a.txt' });
    await system.checkPermission('Write', { path: '/tmp/b.txt' });

    const history = system.getHistory();
    assert.strictEqual(history.length, 2);
    assert.strictEqual(history[0].tool, 'Read');
    assert.strictEqual(history[1].tool, 'Write');
  });
});
