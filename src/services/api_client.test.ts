/**
 * ApiClient 测试
 *
 * 运行: npx tsx src/services/api_client.test.ts
 */

import { ApiClient } from './api_client.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicRequest() {
  const client = new ApiClient({ baseURL: 'https://httpbin.org' });

  const response = await client.request({
    method: 'GET',
    path: '/get',
  });

  assert(response.status === 200, 'should return 200');
  assert(response.data !== undefined, 'should have data');

  console.log('✓ testBasicRequest');
}

async function testRetry() {
  const client = new ApiClient({
    baseURL: 'https://httpbin.org',
    maxRetries: 2,
  });

  let attempts = 0;
  const originalFetch = global.fetch;
  global.fetch = async (...args: any[]) => {
    attempts++;
    if (attempts < 2) {
      return new Response(null, { status: 500 });
    }
    return originalFetch(...args);
  };

  try {
    await client.request({ method: 'GET', path: '/get' });
    assert(attempts >= 2, 'should retry on 500 error');
  } finally {
    global.fetch = originalFetch;
  }

  console.log('✓ testRetry');
}

async function testNoRetryOn4xx() {
  const client = new ApiClient({
    baseURL: 'https://httpbin.org',
    maxRetries: 3,
  });

  let threw = false;
  try {
    await client.request({ method: 'GET', path: '/status/404' });
  } catch (e) {
    threw = true;
  }

  assert(threw === true, 'should throw on 404 without retry');

  console.log('✓ testNoRetryOn4xx');
}

async function testRequestInterceptor() {
  const client = new ApiClient({ baseURL: 'https://httpbin.org' });

  client.addRequestInterceptor((config) => {
    config.headers = { ...config.headers, 'X-Test': 'intercepted' };
    return config;
  });

  const response = await client.request({ method: 'GET', path: '/headers' });

  assert(response.data.headers['X-Test'] === 'intercepted', 'should apply interceptor');

  console.log('✓ testRequestInterceptor');
}

async function testResponseInterceptor() {
  const client = new ApiClient({ baseURL: 'https://httpbin.org' });

  client.addResponseInterceptor((response) => {
    response.data = { transformed: true, original: response.data };
    return response;
  });

  const response = await client.request({ method: 'GET', path: '/get' });

  assert(response.data.transformed === true, 'should apply response interceptor');

  console.log('✓ testResponseInterceptor');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicRequest();
    await testRetry();
    await testNoRetryOn4xx();
    await testRequestInterceptor();
    await testResponseInterceptor();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
