/**
 * 测试 Permission Rule Parser 权限规则解析器
 *
 * 对应 Claude Code 的 src/utils/permissions/permissionRuleParser.ts
 * 权限规则字符串的解析和序列化
 *
 * 运行方式：npx tsx tests/test_permission_rule_parser.ts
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
    escapeRuleContent,
    unescapeRuleContent,
    permissionRuleValueFromString,
    permissionRuleValueToString,
  } = await import('../src/services/permission_rule_parser.js');

  // === escapeRuleContent 测试 ===

  // Test 1: 无特殊字符
  console.log('Test 1: escapeRuleContent 无特殊字符');
  assert(escapeRuleContent('npm install') === 'npm install', '普通文本不变');

  // Test 2: 转义括号
  console.log('Test 2: escapeRuleContent 括号');
  assert(
    escapeRuleContent('print(1)') === 'print\\(1\\)',
    '括号被转义',
  );

  // Test 3: 转义反斜杠
  console.log('Test 3: escapeRuleContent 反斜杠');
  assert(
    escapeRuleContent('echo "test\\nvalue"') === 'echo "test\\\\nvalue"',
    '反斜杠被转义',
  );

  // Test 4: 组合转义（反斜杠 + 括号）
  console.log('Test 4: escapeRuleContent 组合');
  assert(
    escapeRuleContent('a\\b(c)') === 'a\\\\b\\(c\\)',
    '反斜杠先转义，括号后转义',
  );

  // === unescapeRuleContent 测试 ===

  // Test 5: 无转义字符
  console.log('Test 5: unescapeRuleContent 无转义');
  assert(unescapeRuleContent('npm install') === 'npm install', '普通文本不变');

  // Test 6: 反转义括号
  console.log('Test 6: unescapeRuleContent 括号');
  assert(
    unescapeRuleContent('print\\(1\\)') === 'print(1)',
    '括号被反转义',
  );

  // Test 7: 反转义反斜杠
  console.log('Test 7: unescapeRuleContent 反斜杠');
  assert(
    unescapeRuleContent('echo "test\\\\nvalue"') === 'echo "test\\nvalue"',
    '反斜杠被反转义',
  );

  // Test 8: escape → unescape 往返
  console.log('Test 8: 往返一致性');
  const testCases = [
    'npm install',
    'python -c "print(1)"',
    'echo "test\\nvalue"',
    'a\\b(c)',
    'psycopg2.connect()',
  ];
  for (const tc of testCases) {
    assert(
      unescapeRuleContent(escapeRuleContent(tc)) === tc,
      `往返: "${tc}"`,
    );
  }

  // === permissionRuleValueFromString 测试 ===

  // Test 9: 纯工具名
  console.log('Test 9: parseRule 纯工具名');
  {
    const r = permissionRuleValueFromString('Bash');
    assert(r.toolName === 'Bash', 'toolName=Bash');
    assert(r.ruleContent === undefined, '无 ruleContent');
  }

  // Test 10: 工具名 + 内容
  console.log('Test 10: parseRule 工具名+内容');
  {
    const r = permissionRuleValueFromString('Bash(npm install)');
    assert(r.toolName === 'Bash', 'toolName=Bash');
    assert(r.ruleContent === 'npm install', 'ruleContent=npm install');
  }

  // Test 11: 内容中的转义括号
  console.log('Test 11: parseRule 转义括号');
  {
    const r = permissionRuleValueFromString('Bash(python -c "print\\(1\\)")');
    assert(r.toolName === 'Bash', 'toolName=Bash');
    assert(r.ruleContent === 'python -c "print(1)"', '括号被反转义');
  }

  // Test 12: 空内容 = 工具级规则
  console.log('Test 12: parseRule 空内容');
  {
    const r = permissionRuleValueFromString('Bash()');
    assert(r.toolName === 'Bash', 'toolName=Bash');
    assert(r.ruleContent === undefined, '空内容视为工具级');
  }

  // Test 13: 通配符内容 = 工具级规则
  console.log('Test 13: parseRule 通配符');
  {
    const r = permissionRuleValueFromString('Bash(*)');
    assert(r.toolName === 'Bash', 'toolName=Bash');
    assert(r.ruleContent === undefined, '* 视为工具级');
  }

  // Test 14: 无匹配闭括号
  console.log('Test 14: parseRule 无闭括号');
  {
    const r = permissionRuleValueFromString('Bash(npm install');
    assert(r.toolName === 'Bash(npm install', '视为整体工具名');
    assert(r.ruleContent === undefined, '无内容');
  }

  // Test 15: 闭括号不在末尾
  console.log('Test 15: parseRule 闭括号不在末尾');
  {
    const r = permissionRuleValueFromString('Bash(npm)extra');
    assert(r.toolName === 'Bash(npm)extra', '视为整体工具名');
  }

  // Test 16: 缺少工具名
  console.log('Test 16: parseRule 缺少工具名');
  {
    const r = permissionRuleValueFromString('(foo)');
    assert(r.toolName === '(foo)', '视为整体工具名');
  }

  // Test 17: 内容含嵌套括号（已转义）
  console.log('Test 17: parseRule 嵌套转义');
  {
    const r = permissionRuleValueFromString('Edit(fn\\(x, y\\))');
    assert(r.toolName === 'Edit', 'toolName=Edit');
    assert(r.ruleContent === 'fn(x, y)', '嵌套括号正确反转义');
  }

  // === permissionRuleValueToString 测试 ===

  // Test 18: 纯工具名
  console.log('Test 18: toString 纯工具名');
  assert(
    permissionRuleValueToString({ toolName: 'Bash' }) === 'Bash',
    '纯工具名',
  );

  // Test 19: 工具名 + 简单内容
  console.log('Test 19: toString 简单内容');
  assert(
    permissionRuleValueToString({ toolName: 'Bash', ruleContent: 'npm install' }) === 'Bash(npm install)',
    '简单内容',
  );

  // Test 20: 内容含括号
  console.log('Test 20: toString 括号内容');
  assert(
    permissionRuleValueToString({ toolName: 'Bash', ruleContent: 'python -c "print(1)"' }) ===
      'Bash(python -c "print\\(1\\)")',
    '括号被转义',
  );

  // Test 21: parse → toString 往返
  console.log('Test 21: 解析→序列化 往返');
  const ruleStrings = [
    'Bash',
    'Bash(npm install)',
    'Edit(some content)',
    'Bash(python -c "print\\(1\\)")',
  ];
  for (const rs of ruleStrings) {
    const parsed = permissionRuleValueFromString(rs);
    const serialized = permissionRuleValueToString(parsed);
    assert(serialized === rs, `往返: "${rs}" → "${serialized}"`);
  }

  // Test 22: ruleContent 为空字符串
  console.log('Test 22: toString 空 ruleContent');
  assert(
    permissionRuleValueToString({ toolName: 'Bash', ruleContent: '' }) === 'Bash',
    '空字符串视为无内容',
  );

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
