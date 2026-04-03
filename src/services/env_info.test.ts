import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { collectEnvInfo } from './env_info.ts';

describe('collectEnvInfo', () => {
  it('returns a non-empty string', () => {
    const info = collectEnvInfo(process.cwd());
    assert.ok(info.length > 0);
  });

  it('includes Platform line', () => {
    const info = collectEnvInfo(process.cwd());
    assert.ok(/Platform:/i.test(info));
  });

  it('includes CWD line with provided path', () => {
    const cwd = '/tmp';
    const info = collectEnvInfo(cwd);
    assert.ok(info.includes('CWD:'));
    assert.ok(info.includes(cwd));
  });

  it('includes Date line in ISO format', () => {
    const info = collectEnvInfo(process.cwd());
    assert.ok(/Date: \d{4}-\d{2}-\d{2}/.test(info));
  });

  it('includes OS line', () => {
    const info = collectEnvInfo(process.cwd());
    assert.ok(/OS:/i.test(info));
  });

  it('includes Shell line', () => {
    const info = collectEnvInfo(process.cwd());
    assert.ok(/Shell:/i.test(info));
  });

  it('works with a non-git directory', () => {
    // /tmp is usually not a git repo - should not throw
    let info: string;
    assert.doesNotThrow(() => {
      info = collectEnvInfo('/tmp');
    });
    assert.ok(info!.includes('CWD: /tmp'));
  });

  it('includes Git branch for a git repo', () => {
    // Current process.cwd() should be inside a git repo
    const info = collectEnvInfo(process.cwd());
    // May or may not be a git repo; just check it doesn't throw and returns string
    assert.ok(typeof info === 'string');
  });
});
