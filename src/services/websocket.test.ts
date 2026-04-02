/**
 * WebSocket 测试
 *
 * 运行: npx tsx src/services/websocket.test.ts
 *
 * 注意：Node.js 环境需要 ws 库支持 WebSocket
 */

import { WebSocketClient } from './websocket.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicStructure() {
  // 测试基本结构（不需要真实连接）
  const client = new WebSocketClient('wss://echo.websocket.org');

  assert(typeof client.send === 'function', 'should have send method');
  assert(typeof client.close === 'function', 'should have close method');
  assert(typeof client.isConnected === 'function', 'should have isConnected method');
  assert(typeof client.connect === 'function', 'should have connect method');

  console.log('✓ testBasicStructure');
}

async function testEventEmitter() {
  const client = new WebSocketClient('wss://echo.websocket.org');

  let messageReceived = false;
  client.on('message', () => {
    messageReceived = true;
  });

  // 手动触发事件测试
  client.emit('message', 'test');

  assert(messageReceived === true, 'should emit and receive events');

  console.log('✓ testEventEmitter');
}

async function testOptions() {
  const client = new WebSocketClient('wss://echo.websocket.org', {
    autoReconnect: true,
    reconnectDelayMs: 500,
    maxReconnectAttempts: 3,
  });

  assert(client !== null, 'should create client with options');

  console.log('✓ testOptions');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicStructure();
    await testEventEmitter();
    await testOptions();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
