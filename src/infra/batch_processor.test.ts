/**
 * BatchProcessor 测试
 *
 * 运行: npx tsx src/infra/batch_processor.test.ts
 */

import { BatchProcessor } from './batch_processor.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicBatching() {
  const batches: number[][] = [];
  const processor = new BatchProcessor<number>({
    maxBatchSize: 3,
    maxQueueSize: 10,
    process: async (batch) => {
      batches.push([...batch]);
    },
  });

  await processor.add(1);
  await processor.add(2);
  await processor.add(3); // 触发批量处理
  await processor.flush();

  assert(batches.length === 1, 'should create 1 batch');
  assert(batches[0].length === 3, 'batch should have 3 items');
  assert(batches[0][0] === 1 && batches[0][2] === 3, 'batch should contain correct items');
  console.log('✓ testBasicBatching');
}

async function testPartialBatch() {
  const batches: string[][] = [];
  const processor = new BatchProcessor<string>({
    maxBatchSize: 5,
    maxQueueSize: 10,
    process: async (batch) => {
      batches.push([...batch]);
    },
  });

  await processor.add('a');
  await processor.add('b');
  await processor.flush(); // 强制刷新未满的批次

  assert(batches.length === 1, 'should create 1 batch');
  assert(batches[0].length === 2, 'batch should have 2 items');
  console.log('✓ testPartialBatch');
}

async function testByteSizeLimit() {
  const batches: string[][] = [];
  const processor = new BatchProcessor<string>({
    maxBatchSize: 10,
    maxBatchBytes: 20, // 每个 item 约 10 字节，限制 2 个
    maxQueueSize: 20,
    process: async (batch) => {
      batches.push([...batch]);
    },
  });

  await processor.add('item1');
  await processor.add('item2');
  await processor.add('item3'); // 触发字节限制
  await processor.flush();

  assert(batches.length === 2, 'should create 2 batches due to byte limit');
  assert(batches[0].length === 2, 'first batch should have 2 items');
  assert(batches[1].length === 1, 'second batch should have 1 item');
  console.log('✓ testByteSizeLimit');
}

async function testBackpressure() {
  let processCount = 0;
  const processor = new BatchProcessor<number>({
    maxBatchSize: 2,
    maxQueueSize: 3,
    process: async (batch) => {
      processCount++;
      await new Promise(r => setTimeout(r, 50)); // 模拟慢处理
    },
  });

  // 快速添加超过队列容量的项
  const promises = [
    processor.add(1),
    processor.add(2),
    processor.add(3),
    processor.add(4), // 应该阻塞直到有空间
  ];

  await Promise.all(promises);
  await processor.flush();

  assert(processCount === 2, 'should process 2 batches');
  console.log('✓ testBackpressure');
}

async function testClose() {
  const batches: number[][] = [];
  const processor = new BatchProcessor<number>({
    maxBatchSize: 5,
    maxQueueSize: 10,
    process: async (batch) => {
      batches.push([...batch]);
    },
  });

  await processor.add(1);
  await processor.add(2);
  processor.close(); // 关闭前未刷新

  await processor.add(3); // 关闭后添加应该被忽略
  await processor.flush(); // 关闭后刷新应该立即返回

  assert(batches.length === 0, 'should not process after close');
  console.log('✓ testClose');
}

async function testPendingCount() {
  const processor = new BatchProcessor<number>({
    maxBatchSize: 10,
    maxQueueSize: 20,
    process: async (batch) => {
      await new Promise(r => setTimeout(r, 10));
    },
  });

  assert(processor.pendingCount === 0, 'initial pending should be 0');

  await processor.add(1);
  await processor.add(2);
  assert(processor.pendingCount === 2, 'pending should be 2');

  await processor.flush();
  assert(processor.pendingCount === 0, 'pending should be 0 after flush');
  console.log('✓ testPendingCount');
}

async function testErrorHandling() {
  let errorCaught = false;
  const processor = new BatchProcessor<number>({
    maxBatchSize: 2,
    maxQueueSize: 10,
    process: async (batch) => {
      if (batch[0] === 1) {
        throw new Error('Test error');
      }
    },
    onError: (err) => {
      errorCaught = true;
    },
  });

  await processor.add(1);
  await processor.add(2);
  await processor.flush();

  assert(errorCaught, 'should catch error via onError callback');
  console.log('✓ testErrorHandling');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicBatching();
    await testPartialBatch();
    await testByteSizeLimit();
    await testBackpressure();
    await testClose();
    await testPendingCount();
    await testErrorHandling();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
