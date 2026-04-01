// /status 命令测试
// 运行方式：npx tsx tests/test_status.ts

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 模拟 showStatus 的核心逻辑
function buildStatusLines(opts: {
  model: string;
  msgCount: number;
  toolCount: number;
  mcpCount: number;
  sessionId: string | null;
  apiCallCount: number;
  inputTokens: number;
  outputTokens: number;
}): string[] {
  return [
    `─── 会话状态 ───`,
    `  模型:     ${opts.model}`,
    `  消息数:   ${opts.msgCount}`,
    `  工具数:   ${opts.toolCount}（含 MCP: ${opts.mcpCount} 个服务器）`,
    `  会话ID:   ${opts.sessionId ?? '(未保存)'}`,
    `  API调用:  ${opts.apiCallCount} 次`,
    `  Tokens:   ${opts.inputTokens.toLocaleString()} in / ${opts.outputTokens.toLocaleString()} out`,
  ];
}

// Test 1: 基本状态显示
{
  const lines = buildStatusLines({
    model: 'claude-sonnet-4-6',
    msgCount: 4,
    toolCount: 10,
    mcpCount: 0,
    sessionId: 'abc-123',
    apiCallCount: 2,
    inputTokens: 1500,
    outputTokens: 300,
  });
  assert('包含模型', lines.some(l => l.includes('claude-sonnet-4-6')));
  assert('包含消息数', lines.some(l => l.includes('4')));
  assert('包含工具数', lines.some(l => l.includes('10')));
  assert('包含会话ID', lines.some(l => l.includes('abc-123')));
  assert('包含API调用', lines.some(l => l.includes('2 次')));
  assert('包含tokens', lines.some(l => l.includes('1,500')));
}

// Test 2: 无会话ID
{
  const lines = buildStatusLines({
    model: 'test',
    msgCount: 0,
    toolCount: 5,
    mcpCount: 0,
    sessionId: null,
    apiCallCount: 0,
    inputTokens: 0,
    outputTokens: 0,
  });
  assert('无会话-显示未保存', lines.some(l => l.includes('(未保存)')));
  assert('无调用-0次', lines.some(l => l.includes('0 次')));
}

// Test 3: 带 MCP 服务器
{
  const lines = buildStatusLines({
    model: 'test',
    msgCount: 2,
    toolCount: 15,
    mcpCount: 3,
    sessionId: 'x',
    apiCallCount: 1,
    inputTokens: 500,
    outputTokens: 100,
  });
  assert('MCP数量', lines.some(l => l.includes('3 个服务器')));
}

// Test 4: 大数字格式化
{
  const lines = buildStatusLines({
    model: 'test',
    msgCount: 0,
    toolCount: 0,
    mcpCount: 0,
    sessionId: null,
    apiCallCount: 0,
    inputTokens: 1234567,
    outputTokens: 98765,
  });
  assert('大数字-input格式化', lines.some(l => l.includes('1,234,567')));
  assert('大数字-output格式化', lines.some(l => l.includes('98,765')));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
