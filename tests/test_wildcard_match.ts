/**
 * 测试通配符模式匹配器
 *
 * 对应 Claude Code 的 src/utils/permissions/shellRuleMatching.ts
 * 通配符匹配 + 权限规则解析
 *
 * 运行方式：npx tsx tests/test_wildcard_match.ts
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
    hasWildcards,
    matchWildcardPattern,
    parsePermissionRule,
    matchPermissionRule,
  } = await import('../src/services/wildcard_match.js');

  // === hasWildcards 测试 ===

  // Test 1: 有通配符
  console.log('Test 1: hasWildcards 有通配符');
  assert(hasWildcards('git *') === true, 'git *');
  assert(hasWildcards('npm run *') === true, 'npm run *');
  assert(hasWildcards('*') === true, '单独 *');
  assert(hasWildcards('foo*bar') === true, '中间 *');

  // Test 2: 无通配符
  console.log('Test 2: hasWildcards 无通配符');
  assert(hasWildcards('git add') === false, '普通命令');
  assert(hasWildcards('') === false, '空字符串');
  assert(hasWildcards('npm:*') === false, '旧语法 :*');

  // Test 3: 转义的 *
  console.log('Test 3: hasWildcards 转义');
  assert(hasWildcards('echo \\*') === false, '\\* 不是通配符');
  assert(hasWildcards('echo \\\\*') === true, '\\\\* 是通配符（\\被转义）');

  // === matchWildcardPattern 测试 ===

  // Test 4: 基本通配符匹配
  console.log('Test 4: matchWildcardPattern 基本');
  assert(matchWildcardPattern('git *', 'git add') === true, 'git add');
  assert(matchWildcardPattern('git *', 'git commit -m "msg"') === true, 'git commit');
  assert(matchWildcardPattern('git *', 'npm install') === false, 'npm install');

  // Test 5: 尾部通配符可选（单 *）
  console.log('Test 5: matchWildcardPattern 尾部可选');
  assert(matchWildcardPattern('git *', 'git') === true, '裸 git 匹配 "git *"');

  // Test 6: 多通配符
  console.log('Test 6: matchWildcardPattern 多通配符');
  assert(matchWildcardPattern('* run *', 'npm run build') === true, 'npm run build');
  assert(matchWildcardPattern('* run *', 'npm run') === false, '多通配符尾部不可选');

  // Test 7: 精确匹配（无通配符模式）
  console.log('Test 7: matchWildcardPattern 精确');
  assert(matchWildcardPattern('git add', 'git add') === true, '精确匹配');
  assert(matchWildcardPattern('git add', 'git add .') === false, '精确不匹配后缀');

  // Test 8: 转义字符
  console.log('Test 8: matchWildcardPattern 转义');
  assert(matchWildcardPattern('echo \\*', 'echo *') === true, '转义 * 匹配字面 *');
  assert(matchWildcardPattern('echo \\*', 'echo hello') === false, '转义 * 不匹配其他');
  assert(matchWildcardPattern('echo \\\\', 'echo \\') === true, '转义 \\ 匹配字面 \\');

  // Test 9: 大小写敏感/不敏感
  console.log('Test 9: matchWildcardPattern 大小写');
  assert(matchWildcardPattern('Git *', 'git add', false) === false, '默认大小写敏感');
  assert(matchWildcardPattern('Git *', 'git add', true) === true, '大小写不敏感');

  // Test 10: 正则特殊字符不干扰
  console.log('Test 10: matchWildcardPattern 正则安全');
  assert(matchWildcardPattern('echo (hello)', 'echo (hello)') === true, '括号');
  assert(matchWildcardPattern('echo [test]', 'echo [test]') === true, '方括号');
  assert(matchWildcardPattern('a.b', 'a.b') === true, '点号');
  assert(matchWildcardPattern('a.b', 'axb') === false, '点号不匹配任意字符');

  // === parsePermissionRule 测试 ===

  // Test 11: 精确规则
  console.log('Test 11: parsePermissionRule exact');
  const r11 = parsePermissionRule('git add');
  assert(r11.type === 'exact', `type: ${r11.type}`);
  assert(r11.type === 'exact' && r11.command === 'git add', '命令内容');

  // Test 12: 前缀规则（旧语法）
  console.log('Test 12: parsePermissionRule prefix');
  const r12 = parsePermissionRule('npm:*');
  assert(r12.type === 'prefix', `type: ${r12.type}`);
  assert(r12.type === 'prefix' && r12.prefix === 'npm', '前缀内容');

  // Test 13: 通配符规则
  console.log('Test 13: parsePermissionRule wildcard');
  const r13 = parsePermissionRule('git commit *');
  assert(r13.type === 'wildcard', `type: ${r13.type}`);
  assert(r13.type === 'wildcard' && r13.pattern === 'git commit *', '模式内容');

  // === matchPermissionRule 测试 ===

  // Test 14: exact 匹配
  console.log('Test 14: matchPermissionRule exact');
  assert(matchPermissionRule({ type: 'exact', command: 'git add' }, 'git add') === true, '精确匹配');
  assert(matchPermissionRule({ type: 'exact', command: 'git add' }, 'git add .') === false, '精确不匹配');

  // Test 15: prefix 匹配
  console.log('Test 15: matchPermissionRule prefix');
  assert(matchPermissionRule({ type: 'prefix', prefix: 'npm' }, 'npm install') === true, '前缀匹配');
  assert(matchPermissionRule({ type: 'prefix', prefix: 'npm' }, 'npm') === true, '裸命令');
  assert(matchPermissionRule({ type: 'prefix', prefix: 'npm' }, 'npx run') === false, '不同前缀');

  // Test 16: wildcard 匹配
  console.log('Test 16: matchPermissionRule wildcard');
  assert(matchPermissionRule({ type: 'wildcard', pattern: 'git *' }, 'git push') === true, '通配符匹配');
  assert(matchPermissionRule({ type: 'wildcard', pattern: 'git *' }, 'npm push') === false, '通配符不匹配');

  // Test 17: 端到端：parse → match
  console.log('Test 17: 端到端 parse → match');
  const rule = parsePermissionRule('docker compose *');
  assert(matchPermissionRule(rule, 'docker compose up') === true, 'compose up');
  assert(matchPermissionRule(rule, 'docker compose down') === true, 'compose down');
  assert(matchPermissionRule(rule, 'docker compose') === true, '裸 compose');
  assert(matchPermissionRule(rule, 'docker run') === false, 'docker run');

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
