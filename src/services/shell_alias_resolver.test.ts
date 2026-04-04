/**
 * TDD: ShellAliasResolver - Shell 别名解析器
 *
 * 测试覆盖：
 * 1. 注册简单别名
 * 2. 解析已注册别名到原始命令
 * 3. 未知别名返回原始输入
 * 4. 别名链（别名的别名）展开
 * 5. 检测循环别名引用
 * 6. 删除别名
 * 7. 列出所有别名
 * 8. 别名替换时保留参数
 * 9. 从alias字符串批量解析
 * 10. 检查别名是否存在
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ShellAliasResolver } from './shell_alias_resolver.js';

describe('ShellAliasResolver', () => {
  it('registers a simple alias', () => {
    const resolver = new ShellAliasResolver();
    resolver.register('ll', 'ls -la');
    assert.equal(resolver.has('ll'), true);
  });

  it('resolves alias to its expansion', () => {
    const resolver = new ShellAliasResolver();
    resolver.register('ll', 'ls -la');
    assert.equal(resolver.resolve('ll'), 'ls -la');
  });

  it('returns original command for unknown alias', () => {
    const resolver = new ShellAliasResolver();
    assert.equal(resolver.resolve('git status'), 'git status');
  });

  it('expands chained alias (alias of alias)', () => {
    const resolver = new ShellAliasResolver();
    resolver.register('ls', 'ls --color=auto');
    resolver.register('ll', 'ls -la');
    const result = resolver.resolveChain('ll');
    assert.ok(result.includes('--color=auto'));
  });

  it('detects circular alias reference', () => {
    const resolver = new ShellAliasResolver();
    resolver.register('a', 'b');
    resolver.register('b', 'a');
    assert.throws(() => resolver.resolveChain('a'), /circular/i);
  });

  it('deletes an alias', () => {
    const resolver = new ShellAliasResolver();
    resolver.register('gs', 'git status');
    resolver.unregister('gs');
    assert.equal(resolver.has('gs'), false);
  });

  it('lists all registered aliases', () => {
    const resolver = new ShellAliasResolver();
    resolver.register('gs', 'git status');
    resolver.register('gc', 'git commit');
    const list = resolver.list();
    assert.ok(list.some(a => a.alias === 'gs' && a.expansion === 'git status'));
    assert.ok(list.some(a => a.alias === 'gc' && a.expansion === 'git commit'));
  });

  it('preserves trailing arguments when resolving', () => {
    const resolver = new ShellAliasResolver();
    resolver.register('gp', 'git push');
    const result = resolver.resolveWithArgs('gp origin main');
    assert.equal(result, 'git push origin main');
  });

  it('parses alias definitions from shell alias format', () => {
    const resolver = new ShellAliasResolver();
    resolver.parseAliasFile("alias ll='ls -la'\nalias gs='git status'");
    assert.equal(resolver.has('ll'), true);
    assert.equal(resolver.has('gs'), true);
  });

  it('checks alias existence correctly', () => {
    const resolver = new ShellAliasResolver();
    resolver.register('x', 'echo x');
    assert.equal(resolver.has('x'), true);
    assert.equal(resolver.has('y'), false);
  });
});
