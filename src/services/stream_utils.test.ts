import { test } from 'node:test';
import assert from 'node:assert';
import { StreamUtils } from './stream_utils.js';

(async () => {
  await test('应该从数组创建可读流', async () => {
    const data = [1, 2, 3];
    const stream = StreamUtils.fromArray(data);
    const result: number[] = [];
    for await (const chunk of stream) {
      result.push(chunk);
    }
    assert.deepStrictEqual(result, data);
  });

  await test('应该将流转换为数组', async () => {
    const data = [1, 2, 3];
    const stream = StreamUtils.fromArray(data);
    const result = await StreamUtils.toArray(stream);
    assert.deepStrictEqual(result, data);
  });

  await test('应该管道连接流', async () => {
    const data = [1, 2, 3];
    const source = StreamUtils.fromArray(data);
    const result: number[] = [];
    const dest = StreamUtils.createWritable((chunk) => result.push(chunk));
    await StreamUtils.pipe(source, dest);
    assert.deepStrictEqual(result, data);
  });

  await test('应该转换流', async () => {
    const data = [1, 2, 3];
    const stream = StreamUtils.fromArray(data);
    const transformed = StreamUtils.transform(stream, (x: number) => x * 2);
    const result = await StreamUtils.toArray(transformed);
    assert.deepStrictEqual(result, [2, 4, 6]);
  });

  await test('应该过滤流', async () => {
    const data = [1, 2, 3, 4, 5];
    const stream = StreamUtils.fromArray(data);
    const filtered = StreamUtils.filter(stream, (x: number) => x % 2 === 0);
    const result = await StreamUtils.toArray(filtered);
    assert.deepStrictEqual(result, [2, 4]);
  });

  console.log('✅ All tests passed');
})();
