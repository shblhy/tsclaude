/**
 * 测试 Treeify 树形展示器
 *
 * 对应 Claude Code 的 src/utils/treeify.ts
 * 将对象渲染为 ASCII 树形结构
 *
 * 运行方式：npx tsx tests/test_treeify.ts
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
  const { treeify } = await import('../src/infra/treeify.js');

  // === Test 1: 简单扁平对象 ===
  console.log('Test 1: 简单扁平对象');
  const t1 = treeify({ a: 'value1', b: 'value2', c: 'value3' });
  assert(t1.includes('a'), '应包含 key a');
  assert(t1.includes('value1'), '应包含 value1');
  assert(t1.includes('b'), '应包含 key b');
  assert(t1.includes('c'), '应包含 key c');

  // === Test 2: 嵌套对象 ===
  console.log('Test 2: 嵌套对象');
  const t2 = treeify({
    src: {
      main: 'ts',
      utils: {
        helper: 'ts',
      },
    },
    tests: {
      test1: 'ts',
    },
  });
  assert(t2.includes('src'), '应包含 src');
  assert(t2.includes('main'), '应包含 main');
  assert(t2.includes('utils'), '应包含 utils');
  assert(t2.includes('helper'), '应包含 helper');
  assert(t2.includes('tests'), '应包含 tests');

  // === Test 3: 空对象 ===
  console.log('Test 3: 空对象');
  const t3 = treeify({});
  assert(t3.includes('empty') || t3 === '(empty)', `空对象: "${t3}"`);

  // === Test 4: 树形字符 ===
  console.log('Test 4: 树形字符');
  const t4 = treeify({ a: '1', b: '2' });
  // 应包含树形连接字符（├ 或 └）
  assert(t4.includes('├') || t4.includes('└'), `应有树形字符: "${t4}"`);

  // === Test 5: showValues = false ===
  console.log('Test 5: 不显示值');
  const t5 = treeify({ a: 'hidden', b: 'hidden' }, { showValues: false });
  assert(!t5.includes('hidden'), `不应包含值: "${t5}"`);
  assert(t5.includes('a'), '应包含 key');

  // === Test 6: 深层嵌套 ===
  console.log('Test 6: 深层嵌套');
  const t6 = treeify({
    level1: {
      level2: {
        level3: 'deep',
      },
    },
  });
  assert(t6.includes('level1'), '应包含 level1');
  assert(t6.includes('level2'), '应包含 level2');
  assert(t6.includes('level3'), '应包含 level3');
  assert(t6.includes('deep'), '应包含 deep');

  // === Test 7: 混合值类型 ===
  console.log('Test 7: 混合值类型');
  const t7 = treeify({
    name: 'project',
    version: '1.0',
    deps: {
      react: '18.0',
    },
  });
  assert(t7.includes('name'), '应包含 name');
  assert(t7.includes('project'), '应包含 project');
  assert(t7.includes('deps'), '应包含 deps');
  assert(t7.includes('react'), '应包含 react');

  // === Test 8: 最后一个子节点使用 └ ===
  console.log('Test 8: 最后子节点使用 └');
  const t8 = treeify({ a: '1', b: '2' });
  const lines8 = t8.split('\n');
  const lastLine = lines8[lines8.length - 1]!;
  assert(lastLine.includes('└'), `最后行应有 └: "${lastLine}"`);

  // === Test 9: 多行输出 ===
  console.log('Test 9: 多行输出');
  const t9 = treeify({ a: '1', b: '2', c: '3' });
  const lineCount = t9.split('\n').length;
  assert(lineCount >= 3, `应有 >= 3 行, 实际 ${lineCount}`);

  // === Test 10: hideFunctions 过滤函数 ===
  console.log('Test 10: hideFunctions');
  const t10 = treeify(
    { a: 'ok', fn: (() => {}) as any, b: 'ok2' },
    { hideFunctions: true },
  );
  assert(!t10.includes('fn'), `应过滤函数: "${t10}"`);
  assert(t10.includes('a'), '应保留 a');
  assert(t10.includes('b'), '应保留 b');

  // === Test 11: 不过滤函数时显示 [Function] ===
  console.log('Test 11: 显示 [Function]');
  const t11 = treeify(
    { a: 'ok', fn: (() => {}) as any },
    { hideFunctions: false },
  );
  assert(t11.includes('[Function]'), `应显示 [Function]: "${t11}"`);

  // === Test 12: 循环引用 ===
  console.log('Test 12: 循环引用');
  const obj12: any = { a: '1' };
  obj12.self = obj12;
  const t12 = treeify(obj12);
  assert(t12.includes('[Circular]'), `应显示 [Circular]: "${t12}"`);

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
