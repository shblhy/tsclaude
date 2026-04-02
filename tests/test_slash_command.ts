/**
 * 测试 Slash Command 解析器 + Plan Mode 管理器
 *
 * 对应 Claude Code 的 src/utils/slashCommandParsing.ts + plan mode
 *
 * 运行方式：npx tsx tests/test_slash_command.ts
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
    parseSlashCommand,
    PlanModeManager,
  } = await import('../src/services/slash_command.js');

  // === parseSlashCommand 测试 ===

  // Test 1: 基本命令
  console.log('Test 1: 基本命令');
  const r1 = parseSlashCommand('/search foo bar');
  assert(r1 !== null, '应解析成功');
  assert(r1!.commandName === 'search', `命令名: ${r1!.commandName}`);
  assert(r1!.args === 'foo bar', `参数: ${r1!.args}`);
  assert(r1!.isMcp === false, '非 MCP');

  // Test 2: 无参数命令
  console.log('Test 2: 无参数命令');
  const r2 = parseSlashCommand('/help');
  assert(r2 !== null, '应解析成功');
  assert(r2!.commandName === 'help', `命令名: ${r2!.commandName}`);
  assert(r2!.args === '', `参数应为空: "${r2!.args}"`);

  // Test 3: MCP 命令
  console.log('Test 3: MCP 命令');
  const r3 = parseSlashCommand('/mcp:tool (MCP) arg1 arg2');
  assert(r3 !== null, '应解析成功');
  assert(r3!.commandName === 'mcp:tool (MCP)', `MCP 命令名: ${r3!.commandName}`);
  assert(r3!.args === 'arg1 arg2', `参数: ${r3!.args}`);
  assert(r3!.isMcp === true, '应为 MCP');

  // Test 4: 不以 / 开头
  console.log('Test 4: 非斜杠命令');
  const r4 = parseSlashCommand('hello world');
  assert(r4 === null, '非斜杠应返回 null');

  // Test 5: 空字符串
  console.log('Test 5: 空字符串');
  assert(parseSlashCommand('') === null, '空字符串');
  assert(parseSlashCommand('  ') === null, '纯空格');

  // Test 6: 只有 /
  console.log('Test 6: 只有 /');
  assert(parseSlashCommand('/') === null, '只有 /');

  // Test 7: 前后空格
  console.log('Test 7: 前后空格');
  const r7 = parseSlashCommand('  /model sonnet  ');
  assert(r7 !== null, '应解析成功');
  assert(r7!.commandName === 'model', `命令名: ${r7!.commandName}`);
  assert(r7!.args === 'sonnet', `参数: ${r7!.args}`);

  // Test 8: 带连字符的命令
  console.log('Test 8: 连字符命令');
  const r8 = parseSlashCommand('/add-dir /path/to/dir');
  assert(r8 !== null, '应解析成功');
  assert(r8!.commandName === 'add-dir', `命令名: ${r8!.commandName}`);
  assert(r8!.args === '/path/to/dir', `参数: ${r8!.args}`);

  // === PlanModeManager 测试 ===

  // Test 9: 初始状态
  console.log('Test 9: 初始状态');
  const pm = new PlanModeManager();
  assert(pm.isActive() === false, '初始非 plan 模式');
  assert(pm.getMode() === 'normal', `初始模式: ${pm.getMode()}`);

  // Test 10: 进入 plan 模式
  console.log('Test 10: 进入 plan 模式');
  pm.enable();
  assert(pm.isActive() === true, '应为 plan 模式');
  assert(pm.getMode() === 'plan', `模式: ${pm.getMode()}`);

  // Test 11: 退出 plan 模式
  console.log('Test 11: 退出 plan 模式');
  pm.disable();
  assert(pm.isActive() === false, '应为 normal 模式');

  // Test 12: toggle 切换
  console.log('Test 12: toggle 切换');
  pm.toggle();
  assert(pm.isActive() === true, '第一次 toggle → plan');
  pm.toggle();
  assert(pm.isActive() === false, '第二次 toggle → normal');

  // Test 13: getSystemPromptAddition
  console.log('Test 13: 系统提示');
  pm.enable();
  const prompt = pm.getSystemPromptAddition();
  assert(prompt.length > 0, `应有提示: "${prompt.slice(0, 50)}..."`);
  assert(
    prompt.includes('计划') || prompt.includes('plan') || prompt.includes('讨论'),
    '应包含计划相关词',
  );
  pm.disable();
  const noPrompt = pm.getSystemPromptAddition();
  assert(noPrompt === '', 'normal 模式无额外提示');

  // Test 14: formatStatus
  console.log('Test 14: formatStatus');
  pm.enable();
  const status = pm.formatStatus();
  assert(status.includes('plan') || status.includes('计划'), `状态: "${status}"`);
  pm.disable();

  // Test 15: reset
  console.log('Test 15: reset');
  pm.enable();
  pm.reset();
  assert(pm.isActive() === false, 'reset 后应为 normal');

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
