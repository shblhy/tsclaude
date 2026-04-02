/**
 * HttpClient 测试
 *
 * 运行: npx tsx src/services/http_client.test.ts
 */

import { HttpClient } from './http_client.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicGet() {
  const client = new HttpClient({ baseURL: 'https://httpbin.org' });

  const response = await client.get('/get');

  assert(response.status === 200, 'should return 200');
  assert(response.data !== undefined, 'should have data');

  console.log('✓ testBasicGet');
}

async function testQueryParams() {
  const client = new HttpClient({ baseURL: 'https://httpbin.org' });

  const response = await client.get('/get', { params: { foo: 'bar', num: 42 } });

  assert(response.status === 200, 'should return 200');
  assert(response.data.args.foo === 'bar', 'should include query params');
  assert(response.data.args.num === '42', 'should include numeric params');

  console.log('✓ testQueryParams');
}

async function testPost() {
  const client = new HttpClient({ baseURL: 'https://httpbin.org' });

  const response = await client.post('/post', { name: 'test', value: 123 });

  assert(response.status === 200, 'should return 200');
  assert(response.data.json.name === 'test', 'should send JSON body');

  console.log('✓ testPost');
}

async function testHeaders() {
  const client = new HttpClient({
    baseURL: 'https://httpbin.org',
    headers: { 'X-Custom': 'global' },
  });

  const response = await client.get('/headers', {
    headers: { 'X-Request': 'local' },
  });

  assert(response.status === 200, 'should return 200');
  assert(response.data.headers['X-Custom'] === 'global', 'should include global headers');
  assert(response.data.headers['X-Request'] === 'local', 'should include request headers');

  console.log('✓ testHeaders');
}

async function testTimeout() {
  const client = new HttpClient({ baseURL: 'https://httpbin.org', timeout: 100 });

  let threw = false;
  try {
    await client.get('/delay/2');
  } catch (e: any) {
    threw = true;
    assert(e.message.includes('timeout') || e.message.includes('aborted'), 'should timeout');
  }

  assert(threw === true, 'should throw timeout error');

  console.log('✓ testTimeout');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicGet();
    await testQueryParams();
    await testPost();
    await testHeaders();
    await testTimeout();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
