/**
 * 测试参数替换器
 *
 * 对应 Claude Code 的 src/utils/argumentSubstitution.ts
 * 在 skill/command 模板中替换 $ARGUMENTS, $0, $1 等占位符
 *
 * 运行方式：npx tsx tests/test_argument_substitution.ts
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
  const {
    parseArguments,
    parseArgumentNames,
    substituteArguments,
    generateProgressiveArgumentHint,
  } = await import('../src/services/argument_substitution.js');

  // === parseArguments 测试 ===

  // Test 1: 基本空格分割
  console.log('Test 1: parseArguments 基本分割');
  assert(
    JSON.stringify(parseArguments('foo bar baz')) === '["foo","bar","baz"]',
    '简单空格分割',
  );

  // Test 2: 双引号包裹
  console.log('Test 2: parseArguments 双引号');
  const r2 = parseArguments('foo "hello world" baz');
  assert(r2.length === 3, `应有 3 段, 实际 ${r2.length}`);
  assert(r2[1] === 'hello world', `引号内容: "${r2[1]}"`);

  // Test 3: 单引号包裹
  console.log('Test 3: parseArguments 单引号');
  const r3 = parseArguments("foo 'hello world' baz");
  assert(r3.length === 3, `应有 3 段, 实际 ${r3.length}`);
  assert(r3[1] === 'hello world', `单引号内容: "${r3[1]}"`);

  // Test 4: 空字符串
  console.log('Test 4: parseArguments 空');
  assert(parseArguments('').length === 0, '空字符串');
  assert(parseArguments('  ').length === 0, '空白字符串');
  assert(parseArguments(undefined as any).length === 0, 'undefined');

  // Test 5: 连续空格
  console.log('Test 5: parseArguments 连续空格');
  const r5 = parseArguments('foo   bar   baz');
  assert(r5.length === 3, `连续空格应分为 3 段`);

  // === parseArgumentNames 测试 ===

  // Test 6: 字符串格式
  console.log('Test 6: parseArgumentNames 字符串');
  const n6 = parseArgumentNames('foo bar baz');
  assert(JSON.stringify(n6) === '["foo","bar","baz"]', `字符串: ${JSON.stringify(n6)}`);

  // Test 7: 数组格式
  console.log('Test 7: parseArgumentNames 数组');
  const n7 = parseArgumentNames(['foo', 'bar', 'baz']);
  assert(JSON.stringify(n7) === '["foo","bar","baz"]', `数组: ${JSON.stringify(n7)}`);

  // Test 8: 过滤数字名和空串
  console.log('Test 8: parseArgumentNames 过滤');
  const n8 = parseArgumentNames(['foo', '123', '', 'bar']);
  assert(JSON.stringify(n8) === '["foo","bar"]', `过滤后: ${JSON.stringify(n8)}`);

  // Test 9: undefined
  console.log('Test 9: parseArgumentNames undefined');
  assert(parseArgumentNames(undefined).length === 0, 'undefined 应返回空数组');

  // === substituteArguments 测试 ===

  // Test 10: $ARGUMENTS 全量替换
  console.log('Test 10: $ARGUMENTS 全量替换');
  const s10 = substituteArguments('Search for $ARGUMENTS', 'hello world');
  assert(s10 === 'Search for hello world', `结果: "${s10}"`);

  // Test 11: 索引替换 $ARGUMENTS[0], $ARGUMENTS[1]
  console.log('Test 11: $ARGUMENTS[N] 索引替换');
  const s11 = substituteArguments('From $ARGUMENTS[0] to $ARGUMENTS[1]', 'src dest');
  assert(s11 === 'From src to dest', `结果: "${s11}"`);

  // Test 12: 简写索引 $0, $1
  console.log('Test 12: $0 $1 简写索引');
  const s12 = substituteArguments('File: $0, Line: $1', 'main.ts 42');
  assert(s12 === 'File: main.ts, Line: 42', `结果: "${s12}"`);

  // Test 13: 命名参数
  console.log('Test 13: 命名参数');
  const s13 = substituteArguments(
    'Deploy $app to $env',
    'myapp production',
    true,
    ['app', 'env'],
  );
  assert(s13 === 'Deploy myapp to production', `结果: "${s13}"`);

  // Test 14: 无占位符 + appendIfNoPlaceholder
  console.log('Test 14: 无占位符追加');
  const s14 = substituteArguments('Run the task', 'extra args', true);
  assert(s14.includes('ARGUMENTS: extra args'), `应追加: "${s14}"`);

  // Test 15: 无占位符 + appendIfNoPlaceholder=false
  console.log('Test 15: 无占位符不追加');
  const s15 = substituteArguments('Run the task', 'extra args', false);
  assert(s15 === 'Run the task', `不应追加: "${s15}"`);

  // Test 16: args 为 undefined
  console.log('Test 16: args 为 undefined');
  const s16 = substituteArguments('Hello $ARGUMENTS', undefined);
  assert(s16 === 'Hello $ARGUMENTS', `undefined 不替换: "${s16}"`);

  // Test 17: args 为空字符串
  console.log('Test 17: args 为空字符串');
  const s17 = substituteArguments('Hello $ARGUMENTS end', '');
  assert(s17 === 'Hello  end', `空字符串替换为空: "${s17}"`);

  // Test 18: 缺失的索引参数替换为空
  console.log('Test 18: 缺失索引参数');
  const s18 = substituteArguments('A=$0 B=$1 C=$2', 'only');
  assert(s18 === 'A=only B= C=', `缺失参数应为空: "${s18}"`);

  // Test 19: 混合使用
  console.log('Test 19: 混合使用');
  const s19 = substituteArguments(
    'Run $ARGUMENTS with $0 and $1',
    'foo bar',
  );
  assert(s19 === 'Run foo bar with foo and bar', `混合: "${s19}"`);

  // === generateProgressiveArgumentHint 测试 ===

  // Test 20: 提示未填写的参数
  console.log('Test 20: 渐进式提示');
  const h20 = generateProgressiveArgumentHint(['file', 'line', 'col'], ['main.ts']);
  assert(h20 === '[line] [col]', `提示: "${h20}"`);

  // Test 21: 全部填写
  console.log('Test 21: 全部填写');
  const h21 = generateProgressiveArgumentHint(['file'], ['main.ts']);
  assert(h21 === undefined, '全部填写应返回 undefined');

  // Test 22: 空参数名
  console.log('Test 22: 空参数名');
  const h22 = generateProgressiveArgumentHint([], []);
  assert(h22 === undefined, '无参数名应返回 undefined');

  // Test 23: 命名参数不匹配 $0 格式
  console.log('Test 23: 命名参数不替换后续数字');
  const s23 = substituteArguments('$app123', 'myapp', true, ['app']);
  // $app123 不应被替换，因为 app 后面跟着数字（单词边界）
  assert(s23 !== 'myapp123', `不应部分匹配: "${s23}"`);

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
