/**
 * 测试 Agent ID 系统 + 用户输入关键词检测
 *
 * 对应 Claude Code 的：
 * - src/utils/agentId.ts（确定性 Agent ID）
 * - src/utils/userPromptKeywords.ts（关键词匹配）
 *
 * 运行方式：npx tsx tests/test_agent_id.ts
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
    formatAgentId,
    parseAgentId,
    generateRequestId,
    parseRequestId,
  } = await import('../src/services/agent_id.js');

  const {
    matchesNegativeKeyword,
    matchesKeepGoingKeyword,
  } = await import('../src/services/user_prompt_keywords.js');

  // === formatAgentId 测试 ===

  // Test 1: 基本格式化
  console.log('Test 1: formatAgentId 基本');
  assert(
    formatAgentId('team-lead', 'my-project') === 'team-lead@my-project',
    '格式化 agent ID',
  );
  assert(
    formatAgentId('researcher', 'task-123') === 'researcher@task-123',
    '格式化 researcher',
  );

  // === parseAgentId 测试 ===

  // Test 2: 基本解析
  console.log('Test 2: parseAgentId 基本');
  const p2 = parseAgentId('team-lead@my-project');
  assert(p2 !== null, '应解析成功');
  assert(p2!.agentName === 'team-lead', `agentName: ${p2!.agentName}`);
  assert(p2!.teamName === 'my-project', `teamName: ${p2!.teamName}`);

  // Test 3: 无 @ 分隔符
  console.log('Test 3: parseAgentId 无分隔符');
  assert(parseAgentId('nope') === null, '无 @ 应返回 null');
  assert(parseAgentId('') === null, '空字符串应返回 null');

  // Test 4: 多个 @ 取第一个
  console.log('Test 4: parseAgentId 多个 @');
  const p4 = parseAgentId('agent@team@extra');
  assert(p4 !== null, '应解析成功');
  assert(p4!.agentName === 'agent', `agentName: ${p4!.agentName}`);
  assert(p4!.teamName === 'team@extra', `teamName: ${p4!.teamName}`);

  // === generateRequestId 测试 ===

  // Test 5: 格式验证
  console.log('Test 5: generateRequestId 格式');
  const reqId = generateRequestId('shutdown', 'agent@team');
  assert(reqId.startsWith('shutdown-'), `应以 shutdown- 开头: ${reqId}`);
  assert(reqId.includes('@agent@team'), `应包含 @agent@team: ${reqId}`);

  // Test 6: 包含时间戳
  console.log('Test 6: generateRequestId 时间戳');
  const before = Date.now();
  const reqId6 = generateRequestId('plan-approval', 'dev@proj');
  const after = Date.now();
  const parsed6 = parseRequestId(reqId6);
  assert(parsed6 !== null, '应可回解析');
  assert(parsed6!.timestamp >= before && parsed6!.timestamp <= after, '时间戳在范围内');

  // === parseRequestId 测试 ===

  // Test 7: 基本解析
  console.log('Test 7: parseRequestId 基本');
  const p7 = parseRequestId('shutdown-1702500000000@researcher@my-project');
  assert(p7 !== null, '应解析成功');
  assert(p7!.requestType === 'shutdown', `requestType: ${p7!.requestType}`);
  assert(p7!.timestamp === 1702500000000, `timestamp: ${p7!.timestamp}`);
  assert(p7!.agentId === 'researcher@my-project', `agentId: ${p7!.agentId}`);

  // Test 8: 带连字符的 requestType
  console.log('Test 8: parseRequestId 连字符 type');
  const p8 = parseRequestId('plan-approval-5000@agent@team');
  assert(p8 !== null, '应解析成功');
  assert(p8!.requestType === 'plan-approval', `requestType: ${p8!.requestType}`);
  assert(p8!.timestamp === 5000, `timestamp: ${p8!.timestamp}`);

  // Test 9: 无效格式
  console.log('Test 9: parseRequestId 无效');
  assert(parseRequestId('no-at-sign') === null, '无 @ 应返回 null');
  assert(parseRequestId('nodash@agent') === null, '无连字符应返回 null');
  assert(parseRequestId('type-abc@agent') === null, '非数字时间戳应返回 null');

  // === matchesNegativeKeyword 测试 ===

  // Test 10: 匹配负面关键词
  console.log('Test 10: matchesNegativeKeyword 匹配');
  assert(matchesNegativeKeyword('wtf is this') === true, 'wtf');
  assert(matchesNegativeKeyword('this sucks') === true, 'this sucks');
  assert(matchesNegativeKeyword('What the hell') === true, 'what the hell');
  assert(matchesNegativeKeyword('so frustrating') === true, 'so frustrating');
  assert(matchesNegativeKeyword('I am pissed off') === true, 'pissed off');

  // Test 11: 不匹配正常输入
  console.log('Test 11: matchesNegativeKeyword 不匹配');
  assert(matchesNegativeKeyword('hello world') === false, '普通文本');
  assert(matchesNegativeKeyword('please fix this bug') === false, '正常请求');
  assert(matchesNegativeKeyword('') === false, '空字符串');

  // Test 12: 大小写不敏感
  console.log('Test 12: matchesNegativeKeyword 大小写');
  assert(matchesNegativeKeyword('WTF') === true, '大写 WTF');
  assert(matchesNegativeKeyword('This Sucks') === true, '首字母大写');

  // === matchesKeepGoingKeyword 测试 ===

  // Test 13: "continue" 单独使用
  console.log('Test 13: matchesKeepGoingKeyword continue');
  assert(matchesKeepGoingKeyword('continue') === true, 'continue');
  assert(matchesKeepGoingKeyword('  continue  ') === true, '带空格 continue');
  assert(matchesKeepGoingKeyword('please continue the work') === false, '不应匹配句子中的 continue');

  // Test 14: "keep going" / "go on"
  console.log('Test 14: matchesKeepGoingKeyword keep going / go on');
  assert(matchesKeepGoingKeyword('keep going') === true, 'keep going');
  assert(matchesKeepGoingKeyword('please keep going') === true, '句中 keep going');
  assert(matchesKeepGoingKeyword('go on') === true, 'go on');
  assert(matchesKeepGoingKeyword('yes, go on please') === true, '句中 go on');

  // Test 15: 不匹配
  console.log('Test 15: matchesKeepGoingKeyword 不匹配');
  assert(matchesKeepGoingKeyword('start over') === false, '其他指令');
  assert(matchesKeepGoingKeyword('go on a walk') === true, 'go on 匹配（单词边界内）');
  assert(matchesKeepGoingKeyword('') === false, '空字符串');

  // === 往返一致性 ===

  // Test 16: formatAgentId → parseAgentId 往返
  console.log('Test 16: 往返一致性');
  const formatted = formatAgentId('coder', 'proj-x');
  const roundTrip = parseAgentId(formatted);
  assert(roundTrip !== null, '往返解析');
  assert(roundTrip!.agentName === 'coder', '往返 agentName');
  assert(roundTrip!.teamName === 'proj-x', '往返 teamName');

  // Test 17: generateRequestId → parseRequestId 往返
  console.log('Test 17: requestId 往返');
  const agentId = formatAgentId('tester', 'team-y');
  const reqIdRT = generateRequestId('shutdown', agentId);
  const parsedRT = parseRequestId(reqIdRT);
  assert(parsedRT !== null, '往返解析');
  assert(parsedRT!.requestType === 'shutdown', '往返 requestType');
  assert(parsedRT!.agentId === agentId, `往返 agentId: ${parsedRT!.agentId}`);

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
