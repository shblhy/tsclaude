/**
 * 测试 BufferedWriter 缓冲写入器
 *
 * 对应 Claude Code 的 src/utils/bufferedWriter.ts
 * 缓冲写入操作，支持定时刷新和溢出处理
 *
 * 运行方式：npx tsx tests/test_buffered_writer.ts
 */

// ── 测试辅助 ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond: boolean, msg: string) {
  if (cond) { passed++; }
  else { failed++; console.error(`  FAIL: ${msg}`); }
}

// ── 导入模块 ────────────────────────────────────────────────
async function runTests() {
  const { createBufferedWriter } = await import('../src/infra/buffered_writer.js');

  // === Test 1: immediateMode 直接写入 ===
  console.log('Test 1: immediateMode 直接写入');
  const writes1: string[] = [];
  const w1 = createBufferedWriter({
    writeFn: (s) => writes1.push(s),
    immediateMode: true,
  });
  w1.write('hello');
  w1.write('world');
  assert(writes1.length === 2, `直接模式应有 2 次写入, 实际 ${writes1.length}`);
  assert(writes1[0] === 'hello', '第一次写入 hello');
  assert(writes1[1] === 'world', '第二次写入 world');
  w1.dispose();

  // === Test 2: 缓冲模式 - flush 合并写入 ===
  console.log('Test 2: 缓冲模式 - flush 合并');
  const writes2: string[] = [];
  const w2 = createBufferedWriter({
    writeFn: (s) => writes2.push(s),
    flushIntervalMs: 10000, // 不自动触发
  });
  w2.write('a');
  w2.write('b');
  w2.write('c');
  assert(writes2.length === 0, 'flush 前不应写入');
  w2.flush();
  assert(writes2.length === 1, 'flush 后应有 1 次合并写入');
  assert(writes2[0] === 'abc', '内容应为 abc');
  w2.dispose();

  // === Test 3: dispose 自动 flush ===
  console.log('Test 3: dispose 自动 flush');
  const writes3: string[] = [];
  const w3 = createBufferedWriter({
    writeFn: (s) => writes3.push(s),
    flushIntervalMs: 10000,
  });
  w3.write('data');
  assert(writes3.length === 0, 'dispose 前不应写入');
  w3.dispose();
  assert(writes3.length === 1, 'dispose 后应 flush');
  assert(writes3[0] === 'data', '内容正确');

  // === Test 4: 空缓冲 flush 不写入 ===
  console.log('Test 4: 空缓冲 flush 不写入');
  const writes4: string[] = [];
  const w4 = createBufferedWriter({
    writeFn: (s) => writes4.push(s),
  });
  w4.flush();
  assert(writes4.length === 0, '空缓冲 flush 不应写入');
  w4.dispose();

  // === Test 5: maxBufferSize 触发溢出 ===
  console.log('Test 5: maxBufferSize 触发溢出');
  const writes5: string[] = [];
  const w5 = createBufferedWriter({
    writeFn: (s) => writes5.push(s),
    maxBufferSize: 3,
    flushIntervalMs: 10000,
  });
  w5.write('a');
  w5.write('b');
  // 还没到 3
  assert(writes5.length === 0, '2 条时不应溢出');
  w5.write('c'); // 第 3 条触发 flushDeferred
  // flushDeferred 使用 setImmediate，这里先 flush 剩余
  w5.dispose();
  // 溢出的内容通过 setImmediate 或 dispose 写出
  assert(writes5.length >= 1, `溢出后应有写入, 实际 ${writes5.length}`);
  const combined5 = writes5.join('');
  assert(combined5 === 'abc', `合并内容应为 abc, 实际 "${combined5}"`);

  // === Test 6: maxBufferBytes 触发溢出 ===
  console.log('Test 6: maxBufferBytes 触发溢出');
  const writes6: string[] = [];
  const w6 = createBufferedWriter({
    writeFn: (s) => writes6.push(s),
    maxBufferBytes: 5,
    maxBufferSize: 100,
    flushIntervalMs: 10000,
  });
  w6.write('ab');  // 2 bytes
  w6.write('cd');  // 4 bytes
  assert(writes6.length === 0, '4 bytes 不应溢出');
  w6.write('e');   // 5 bytes -> 触发
  w6.dispose();
  const combined6 = writes6.join('');
  assert(combined6 === 'abcde', `合并内容应为 abcde, 实际 "${combined6}"`);

  // === Test 7: 多次 flush ===
  console.log('Test 7: 多次 flush');
  const writes7: string[] = [];
  const w7 = createBufferedWriter({
    writeFn: (s) => writes7.push(s),
    flushIntervalMs: 10000,
  });
  w7.write('batch1');
  w7.flush();
  w7.write('batch2');
  w7.flush();
  assert(writes7.length === 2, '应有 2 次 flush');
  assert(writes7[0] === 'batch1', '第一批正确');
  assert(writes7[1] === 'batch2', '第二批正确');
  w7.dispose();

  // === Test 8: 定时 flush ===
  console.log('Test 8: 定时 flush（50ms）');
  const writes8: string[] = [];
  const w8 = createBufferedWriter({
    writeFn: (s) => writes8.push(s),
    flushIntervalMs: 50,
  });
  w8.write('timed');
  assert(writes8.length === 0, '立即检查应为空');

  // 等待定时器触发
  await new Promise(resolve => setTimeout(resolve, 100));
  assert(writes8.length === 1, `定时后应有写入, 实际 ${writes8.length}`);
  assert(writes8[0] === 'timed', '内容正确');
  w8.dispose();

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
