import { URLUtils } from './url_utils.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testGetParams() {
  const params = URLUtils.getParams('https://example.com?foo=bar&baz=qux');
  assert(params.foo === 'bar' && params.baz === 'qux', 'should parse params');
  console.log('✓ testGetParams');
}

function testBuild() {
  const url = URLUtils.build('https://example.com', { foo: 'bar', baz: 'qux' });
  assert(url.includes('foo=bar') && url.includes('baz=qux'), 'should build URL');
  console.log('✓ testBuild');
}

function testIsValid() {
  assert(URLUtils.isValid('https://example.com') === true, 'should validate valid URL');
  assert(URLUtils.isValid('not-a-url') === false, 'should reject invalid URL');
  console.log('✓ testIsValid');
}

function testGetDomain() {
  assert(URLUtils.getDomain('https://example.com/path') === 'example.com', 'should extract domain');
  console.log('✓ testGetDomain');
}

testGetParams();
testBuild();
testIsValid();
testGetDomain();
console.log('✅ All tests passed');
