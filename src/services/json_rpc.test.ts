/**
 * JsonRpc 测试
 *
 * 运行: npx tsx src/services/json_rpc.test.ts
 */

import { JsonRpcClient, JsonRpcServer } from './json_rpc.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicCall() {
  const server = new JsonRpcServer();
  server.register('add', async (a: number, b: number) => a + b);

  const client = new JsonRpcClient(async (request) => {
    return server.handle(request);
  });

  const result = await client.call('add', [5, 3]);
  assert(result === 8, 'should return correct result');

  console.log('✓ testBasicCall');
}

async function testNamedParams() {
  const server = new JsonRpcServer();
  server.register('greet', async (params: { name: string }) => `Hello, ${params.name}!`);

  const client = new JsonRpcClient(async (request) => {
    return server.handle(request);
  });

  const result = await client.call('greet', { name: 'Alice' });
  assert(result === 'Hello, Alice!', 'should handle named params');

  console.log('✓ testNamedParams');
}

async function testMethodNotFound() {
  const server = new JsonRpcServer();

  const client = new JsonRpcClient(async (request) => {
    return server.handle(request);
  });

  let threw = false;
  try {
    await client.call('unknown', []);
  } catch (e: any) {
    threw = true;
    assert(e.message.includes('not found'), 'should throw method not found error');
  }

  assert(threw === true, 'should throw error');

  console.log('✓ testMethodNotFound');
}

async function testErrorHandling() {
  const server = new JsonRpcServer();
  server.register('fail', async () => {
    throw new Error('intentional error');
  });

  const client = new JsonRpcClient(async (request) => {
    return server.handle(request);
  });

  let threw = false;
  try {
    await client.call('fail', []);
  } catch (e: any) {
    threw = true;
    assert(e.message.includes('intentional error'), 'should propagate error');
  }

  assert(threw === true, 'should throw error');

  console.log('✓ testErrorHandling');
}

async function testBatchRequests() {
  const server = new JsonRpcServer();
  server.register('double', async (x: number) => x * 2);

  const client = new JsonRpcClient(async (request) => {
    return server.handle(request);
  });

  const results = await Promise.all([
    client.call('double', [5]),
    client.call('double', [10]),
    client.call('double', [15]),
  ]);

  assert(results[0] === 10, 'should return first result');
  assert(results[1] === 20, 'should return second result');
  assert(results[2] === 30, 'should return third result');

  console.log('✓ testBatchRequests');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicCall();
    await testNamedParams();
    await testMethodNotFound();
    await testErrorHandling();
    await testBatchRequests();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
