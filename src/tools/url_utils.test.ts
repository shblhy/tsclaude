import { describe, it } from 'node:test';
import assert from 'node:assert';
import { URLUtils } from './url_utils.js';

describe('URLUtils', () => {
  it('should parse URL', () => {
    const result = URLUtils.parse('https://example.com:8080/path?key=value#hash');
    assert.strictEqual(result.protocol, 'https:');
    assert.strictEqual(result.hostname, 'example.com');
    assert.strictEqual(result.port, '8080');
    assert.strictEqual(result.pathname, '/path');
  });

  it('should get query params', () => {
    const result = URLUtils.getParams('https://example.com?name=John&age=30');
    assert.deepStrictEqual(result, { name: 'John', age: '30' });
  });

  it('should build URL with params', () => {
    const result = URLUtils.build('https://example.com', { name: 'John', age: '30' });
    assert.ok(result.includes('name=John'));
    assert.ok(result.includes('age=30'));
  });

  it('should check if valid URL', () => {
    assert.strictEqual(URLUtils.isValid('https://example.com'), true);
    assert.strictEqual(URLUtils.isValid('not-a-url'), false);
  });

  it('should get domain', () => {
    assert.strictEqual(URLUtils.getDomain('https://example.com/path'), 'example.com');
  });

  it('should join URL parts', () => {
    const result = URLUtils.join('https://example.com', 'api', 'users');
    assert.strictEqual(result, 'https://example.com/api/users');
  });

  it('should encode URL component', () => {
    assert.strictEqual(URLUtils.encode('hello world'), 'hello%20world');
  });

  it('should decode URL component', () => {
    assert.strictEqual(URLUtils.decode('hello%20world'), 'hello world');
  });
});
