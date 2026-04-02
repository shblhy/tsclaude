/**
 * 测试 Effort 级别管理器
 *
 * 对应 Claude Code 的 src/utils/effort.ts
 * 管理思考努力级别，映射到 thinking budget_tokens
 *
 * 运行方式：npx tsx tests/test_effort_manager.ts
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
    EFFORT_LEVELS,
    isEffortLevel,
    parseEffortLevel,
    getEffortBudget,
    getEffortDescription,
    EffortManager,
  } = await import('../src/services/effort_manager.js');

  // === EFFORT_LEVELS 常量 ===

  // Test 1: 级别列表
  console.log('Test 1: 级别列表');
  assert(EFFORT_LEVELS.length === 4, '应有 4 个级别');
  assert(EFFORT_LEVELS.includes('low'), '包含 low');
  assert(EFFORT_LEVELS.includes('medium'), '包含 medium');
  assert(EFFORT_LEVELS.includes('high'), '包含 high');
  assert(EFFORT_LEVELS.includes('max'), '包含 max');

  // === isEffortLevel ===

  // Test 2: 有效级别
  console.log('Test 2: isEffortLevel 有效级别');
  assert(isEffortLevel('low') === true, 'low 有效');
  assert(isEffortLevel('medium') === true, 'medium 有效');
  assert(isEffortLevel('high') === true, 'high 有效');
  assert(isEffortLevel('max') === true, 'max 有效');

  // Test 3: 无效级别
  console.log('Test 3: isEffortLevel 无效级别');
  assert(isEffortLevel('invalid') === false, 'invalid 无效');
  assert(isEffortLevel('') === false, '空字符串无效');
  assert(isEffortLevel('LOW') === false, '大写无效（区分大小写）');

  // === parseEffortLevel ===

  // Test 4: 解析有效输入
  console.log('Test 4: parseEffortLevel 有效输入');
  assert(parseEffortLevel('low') === 'low', '解析 low');
  assert(parseEffortLevel('high') === 'high', '解析 high');
  assert(parseEffortLevel('  medium  ') === 'medium', '解析带空格');

  // Test 5: 解析大小写不敏感
  console.log('Test 5: parseEffortLevel 大小写不敏感');
  assert(parseEffortLevel('LOW') === 'low', '解析 LOW');
  assert(parseEffortLevel('High') === 'high', '解析 High');
  assert(parseEffortLevel('MAX') === 'max', '解析 MAX');

  // Test 6: 解析无效输入
  console.log('Test 6: parseEffortLevel 无效输入');
  assert(parseEffortLevel('invalid') === undefined, '无效输入返回 undefined');
  assert(parseEffortLevel('') === undefined, '空字符串返回 undefined');

  // === getEffortBudget ===

  // Test 7: budget_tokens 映射
  console.log('Test 7: getEffortBudget 映射');
  const lowBudget = getEffortBudget('low');
  const medBudget = getEffortBudget('medium');
  const highBudget = getEffortBudget('high');
  const maxBudget = getEffortBudget('max');

  assert(lowBudget !== undefined, 'low 有 budget');
  assert(medBudget !== undefined, 'medium 有 budget');
  assert(highBudget !== undefined, 'high 有 budget');
  assert(maxBudget !== undefined, 'max 有 budget');
  assert(lowBudget! < medBudget!, 'low < medium');
  assert(medBudget! < highBudget!, 'medium < high');
  assert(highBudget! < maxBudget!, 'high < max');

  // === getEffortDescription ===

  // Test 8: 描述文本
  console.log('Test 8: getEffortDescription');
  assert(typeof getEffortDescription('low') === 'string', 'low 有描述');
  assert(typeof getEffortDescription('max') === 'string', 'max 有描述');
  assert(getEffortDescription('low').length > 0, '描述非空');

  // === EffortManager 类 ===

  // Test 9: 初始状态
  console.log('Test 9: EffortManager 初始状态');
  const mgr = new EffortManager();
  assert(mgr.getCurrentLevel() === undefined, '初始无级别（使用模型默认）');
  assert(mgr.getThinkingConfig() === undefined, '初始无 thinking config');

  // Test 10: 设置级别
  console.log('Test 10: EffortManager 设置级别');
  mgr.setLevel('high');
  assert(mgr.getCurrentLevel() === 'high', '级别应为 high');
  const config = mgr.getThinkingConfig();
  assert(config !== undefined, 'thinking config 应存在');
  assert(config!.type === 'enabled', 'type 应为 enabled');
  assert(config!.budget_tokens === highBudget, `budget 应为 ${highBudget}`);

  // Test 11: 切换级别
  console.log('Test 11: EffortManager 切换级别');
  mgr.setLevel('low');
  assert(mgr.getCurrentLevel() === 'low', '切换到 low');
  assert(mgr.getThinkingConfig()!.budget_tokens === lowBudget, 'budget 更新');

  // Test 12: 重置级别
  console.log('Test 12: EffortManager 重置');
  mgr.reset();
  assert(mgr.getCurrentLevel() === undefined, '重置后无级别');
  assert(mgr.getThinkingConfig() === undefined, '重置后无 config');

  // Test 13: 格式化状态
  console.log('Test 13: EffortManager 格式化');
  mgr.setLevel('medium');
  const status = mgr.formatStatus();
  assert(status.includes('medium'), '状态包含级别');
  assert(status.includes(String(medBudget)), '状态包含 budget');

  // Test 14: 未设置时的格式化
  console.log('Test 14: EffortManager 未设置时格式化');
  const mgr2 = new EffortManager();
  const status2 = mgr2.formatStatus();
  assert(status2.includes('默认') || status2.includes('auto') || status2.includes('default'),
    '未设置应显示默认');

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
