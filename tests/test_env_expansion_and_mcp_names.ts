/**
 * 测试：环境变量展开 + MCP 名称工具
 *
 * 对应 Claude Code 的 envExpansion.ts + normalization.ts + mcpStringUtils.ts
 *
 * 运行方式：npx tsx tests/test_env_expansion_and_mcp_names.ts
 */
import { expandEnvVarsInString } from '../src/infra/env_expansion.js';
import {
  normalizeNameForMCP,
  mcpInfoFromString,
  buildMcpToolName,
  getMcpDisplayName,
  extractMcpToolDisplayName,
} from '../src/infra/mcp_names.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// expandEnvVarsInString 基本替换
// ============================================================
{
  // 设置测试环境变量
  process.env.TEST_VAR_A = 'hello';
  process.env.TEST_VAR_B = 'world';

  const r = expandEnvVarsInString('${TEST_VAR_A} ${TEST_VAR_B}');
  test('基本替换', r.expanded === 'hello world');
  test('无缺失变量', r.missingVars.length === 0);
}

// ============================================================
// expandEnvVarsInString 默认值
// ============================================================
{
  delete process.env.TEST_MISSING_VAR;
  const r = expandEnvVarsInString('${TEST_MISSING_VAR:-fallback}');
  test('默认值替换', r.expanded === 'fallback');
  test('有默认值不报缺失', r.missingVars.length === 0);
}

// ============================================================
// expandEnvVarsInString 缺失变量（无默认值）
// ============================================================
{
  delete process.env.TEST_TOTALLY_MISSING;
  const r = expandEnvVarsInString('prefix-${TEST_TOTALLY_MISSING}-suffix');
  test('缺失变量保留原始', r.expanded === 'prefix-${TEST_TOTALLY_MISSING}-suffix');
  test('缺失变量报告', r.missingVars.length === 1 && r.missingVars[0] === 'TEST_TOTALLY_MISSING');
}

// ============================================================
// expandEnvVarsInString 无变量
// ============================================================
{
  const r = expandEnvVarsInString('no variables here');
  test('无变量原样返回', r.expanded === 'no variables here');
  test('无变量无缺失', r.missingVars.length === 0);
}

// ============================================================
// expandEnvVarsInString 空字符串
// ============================================================
{
  const r = expandEnvVarsInString('');
  test('空字符串返回空', r.expanded === '');
}

// ============================================================
// expandEnvVarsInString 默认值中含 :-
// ============================================================
{
  delete process.env.TEST_COLON_VAR;
  const r = expandEnvVarsInString('${TEST_COLON_VAR:-has:-colon}');
  // JS split(':-', 2) 限制结果数组长度，不合并剩余部分
  test('默认值含冒号', r.expanded === 'has');
}

// ============================================================
// expandEnvVarsInString 多个缺失
// ============================================================
{
  delete process.env.MISS_A;
  delete process.env.MISS_B;
  const r = expandEnvVarsInString('${MISS_A} and ${MISS_B}');
  test('多个缺失', r.missingVars.length === 2);
}

// ============================================================
// expandEnvVarsInString 变量为空字符串
// ============================================================
{
  process.env.EMPTY_VAR = '';
  const r = expandEnvVarsInString('${EMPTY_VAR}');
  test('空值变量替换为空', r.expanded === '');
  test('空值不算缺失', r.missingVars.length === 0);
}

// ============================================================
// normalizeNameForMCP 基本
// ============================================================
{
  test('字母数字不变', normalizeNameForMCP('hello123') === 'hello123');
  test('连字符保留', normalizeNameForMCP('my-server') === 'my-server');
  test('下划线保留', normalizeNameForMCP('my_server') === 'my_server');
}

// ============================================================
// normalizeNameForMCP 替换无效字符
// ============================================================
{
  test('空格替换', normalizeNameForMCP('my server') === 'my_server');
  test('点号替换', normalizeNameForMCP('my.server') === 'my_server');
  test('特殊字符替换', normalizeNameForMCP('my@server!') === 'my_server_');
}

// ============================================================
// normalizeNameForMCP claude.ai 前缀特殊处理
// ============================================================
{
  const r = normalizeNameForMCP('claude.ai my  tool');
  test('claude.ai 合并下划线', !r.includes('__'));
  test('claude.ai 无前导下划线', !r.startsWith('_'));
  test('claude.ai 无尾随下划线', !r.endsWith('_'));
}

// ============================================================
// mcpInfoFromString 有效
// ============================================================
{
  const r = mcpInfoFromString('mcp__github__create_issue');
  test('解析 mcp 字符串', r !== null);
  test('服务器名', r?.serverName === 'github');
  test('工具名', r?.toolName === 'create_issue');
}

// ============================================================
// mcpInfoFromString 无工具名
// ============================================================
{
  const r = mcpInfoFromString('mcp__github');
  test('无工具名', r !== null && r.toolName === undefined);
  test('只有服务器名', r !== null && r.serverName === 'github');
}

// ============================================================
// mcpInfoFromString 无效
// ============================================================
{
  test('非 mcp 前缀', mcpInfoFromString('notmcp__server__tool') === null);
  test('无分隔符', mcpInfoFromString('mcp') === null);
  test('空字符串', mcpInfoFromString('') === null);
}

// ============================================================
// mcpInfoFromString 工具名含双下划线
// ============================================================
{
  const r = mcpInfoFromString('mcp__server__tool__subtool');
  test('双下划线工具名', r !== null && r.toolName === 'tool__subtool');
}

// ============================================================
// buildMcpToolName
// ============================================================
{
  const r = buildMcpToolName('github', 'create_issue');
  test('构建 MCP 工具名', r === 'mcp__github__create_issue');
}

// ============================================================
// buildMcpToolName 带特殊字符
// ============================================================
{
  const r = buildMcpToolName('my server', 'my.tool');
  test('构建含特殊字符', r === 'mcp__my_server__my_tool');
}

// ============================================================
// getMcpDisplayName
// ============================================================
{
  test('获取显示名', getMcpDisplayName('mcp__github__create_issue', 'github') === 'create_issue');
}

// ============================================================
// extractMcpToolDisplayName
// ============================================================
{
  test('提取显示名', extractMcpToolDisplayName('github - Create Issue (MCP)') === 'Create Issue');
  test('无 MCP 后缀', extractMcpToolDisplayName('github - Create Issue') === 'Create Issue');
  test('无服务器前缀', extractMcpToolDisplayName('Create Issue (MCP)') === 'Create Issue');
  test('纯文本', extractMcpToolDisplayName('Create Issue') === 'Create Issue');
}

// ============================================================
// 清理测试环境变量
// ============================================================
delete process.env.TEST_VAR_A;
delete process.env.TEST_VAR_B;
delete process.env.EMPTY_VAR;

// ============================================================
// 汇总
// ============================================================
console.log(`\nEnvExpansion + MCP Names tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
