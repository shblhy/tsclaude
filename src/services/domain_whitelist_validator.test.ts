/**
 * TDD: DomainWhitelistValidator - WebFetch 域名白名单验证
 *
 * 对应 Claude Code 的 WebFetchTool 域名白名单检查
 * 验证 URL 是否在允许的域名列表中，支持通配符
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DomainWhitelistValidator } from './domain_whitelist_validator.js';

describe('DomainWhitelistValidator', () => {
  it('空白名单时拒绝所有域名', () => {
    const validator = new DomainWhitelistValidator([]);
    assert.strictEqual(validator.isAllowed('https://example.com/page'), false);
  });

  it('精确域名匹配', () => {
    const validator = new DomainWhitelistValidator(['example.com']);
    assert.strictEqual(validator.isAllowed('https://example.com/page'), true);
    assert.strictEqual(validator.isAllowed('https://other.com/page'), false);
  });

  it('通配符 * 匹配任意子域名', () => {
    const validator = new DomainWhitelistValidator(['*.github.com']);
    assert.strictEqual(validator.isAllowed('https://api.github.com/repos'), true);
    assert.strictEqual(validator.isAllowed('https://raw.github.com/file'), true);
    assert.strictEqual(validator.isAllowed('https://github.com/page'), false, '不应匹配根域名');
    assert.strictEqual(validator.isAllowed('https://evil.com/page'), false);
  });

  it('* 通配符匹配所有域名', () => {
    const validator = new DomainWhitelistValidator(['*']);
    assert.strictEqual(validator.isAllowed('https://any.com/path'), true);
    assert.strictEqual(validator.isAllowed('http://another.org'), true);
  });

  it('多域名列表支持任意一条匹配', () => {
    const validator = new DomainWhitelistValidator(['example.com', 'github.com']);
    assert.strictEqual(validator.isAllowed('https://example.com'), true);
    assert.strictEqual(validator.isAllowed('https://github.com/repo'), true);
    assert.strictEqual(validator.isAllowed('https://evil.com'), false);
  });

  it('无效 URL 被拒绝', () => {
    const validator = new DomainWhitelistValidator(['example.com']);
    assert.strictEqual(validator.isAllowed('not-a-url'), false);
    assert.strictEqual(validator.isAllowed(''), false);
  });

  it('http 和 https 都被支持', () => {
    const validator = new DomainWhitelistValidator(['example.com']);
    assert.strictEqual(validator.isAllowed('http://example.com'), true);
    assert.strictEqual(validator.isAllowed('https://example.com'), true);
  });

  it('域名匹配大小写不敏感', () => {
    const validator = new DomainWhitelistValidator(['Example.COM']);
    assert.strictEqual(validator.isAllowed('https://example.com/page'), true);
    assert.strictEqual(validator.isAllowed('https://EXAMPLE.COM/page'), true);
  });

  it('getBlockedDomain 返回被拒绝的域名', () => {
    const validator = new DomainWhitelistValidator(['example.com']);
    assert.strictEqual(validator.getBlockedDomain('https://evil.com/path'), 'evil.com');
    assert.strictEqual(validator.getBlockedDomain('https://example.com/ok'), null);
  });

  it('addDomain 动态添加白名单域名', () => {
    const validator = new DomainWhitelistValidator(['example.com']);
    assert.strictEqual(validator.isAllowed('https://new.com'), false);
    validator.addDomain('new.com');
    assert.strictEqual(validator.isAllowed('https://new.com'), true);
  });

  it('removeDomain 动态移除白名单域名', () => {
    const validator = new DomainWhitelistValidator(['example.com', 'other.com']);
    validator.removeDomain('example.com');
    assert.strictEqual(validator.isAllowed('https://example.com'), false);
    assert.strictEqual(validator.isAllowed('https://other.com'), true);
  });
});
