/**
 * TDD: Bash 命令安全检查测试
 */
import { describe, it, expect } from 'vitest';
import {
  getDestructiveCommandWarning,
  isDestructiveCommand,
} from './command_safety.js';

describe('getDestructiveCommandWarning', () => {
  it('returns null for safe command', () => {
    expect(getDestructiveCommandWarning('ls -la')).toBeNull();
    expect(getDestructiveCommandWarning('echo hello')).toBeNull();
    expect(getDestructiveCommandWarning('cat file.txt')).toBeNull();
  });

  it('detects rm -rf', () => {
    const warning = getDestructiveCommandWarning('rm -rf /tmp/test');
    expect(warning).not.toBeNull();
    expect(warning).toContain('注意');
  });

  it('detects rm -fr (reversed flags)', () => {
    const warning = getDestructiveCommandWarning('rm -fr /tmp/test');
    expect(warning).not.toBeNull();
  });

  it('detects git push --force', () => {
    const warning = getDestructiveCommandWarning('git push origin main --force');
    expect(warning).not.toBeNull();
    expect(warning).toContain('注意');
  });

  it('detects git push -f shorthand', () => {
    const warning = getDestructiveCommandWarning('git push -f');
    expect(warning).not.toBeNull();
  });

  it('detects git reset --hard', () => {
    const warning = getDestructiveCommandWarning('git reset --hard HEAD~1');
    expect(warning).not.toBeNull();
    expect(warning).toContain('注意');
  });

  it('detects git clean -f', () => {
    const warning = getDestructiveCommandWarning('git clean -f');
    expect(warning).not.toBeNull();
  });

  it('does NOT flag git clean --dry-run', () => {
    // dry-run should not be destructive
    const warning = getDestructiveCommandWarning('git clean -n');
    expect(warning).toBeNull();
  });

  it('detects git stash drop', () => {
    const warning = getDestructiveCommandWarning('git stash drop');
    expect(warning).not.toBeNull();
  });

  it('detects git stash clear', () => {
    const warning = getDestructiveCommandWarning('git stash clear');
    expect(warning).not.toBeNull();
  });

  it('detects git branch -D', () => {
    const warning = getDestructiveCommandWarning('git branch -D my-branch');
    expect(warning).not.toBeNull();
  });

  it('detects SQL DROP TABLE', () => {
    const warning = getDestructiveCommandWarning('DROP TABLE users');
    expect(warning).not.toBeNull();
    expect(warning).toContain('数据库');
  });

  it('detects SQL TRUNCATE', () => {
    const warning = getDestructiveCommandWarning('TRUNCATE TABLE logs');
    expect(warning).not.toBeNull();
  });

  it('detects mkfs', () => {
    const warning = getDestructiveCommandWarning('mkfs.ext4 /dev/sdb1');
    expect(warning).not.toBeNull();
  });

  it('detects dd writing to device', () => {
    const warning = getDestructiveCommandWarning('dd if=/dev/zero of=/dev/sda');
    expect(warning).not.toBeNull();
  });

  it('does NOT flag dd writing to regular file', () => {
    const warning = getDestructiveCommandWarning('dd if=/dev/zero of=./output.bin');
    expect(warning).toBeNull();
  });

  it('detects kill -9', () => {
    const warning = getDestructiveCommandWarning('kill -9 1234');
    expect(warning).not.toBeNull();
  });

  it('detects killall', () => {
    const warning = getDestructiveCommandWarning('killall node');
    expect(warning).not.toBeNull();
  });

  it('detects chmod -R on root', () => {
    const warning = getDestructiveCommandWarning('chmod -R 777 /');
    expect(warning).not.toBeNull();
  });
});

describe('isDestructiveCommand', () => {
  it('returns false for safe command', () => {
    expect(isDestructiveCommand('ls')).toBe(false);
    expect(isDestructiveCommand('git status')).toBe(false);
  });

  it('returns true for destructive command', () => {
    expect(isDestructiveCommand('rm -rf /')).toBe(true);
    expect(isDestructiveCommand('git reset --hard')).toBe(true);
  });
});
