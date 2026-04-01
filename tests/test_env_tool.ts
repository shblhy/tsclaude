/**
 * 测试：GetEnv 环境变量工具
 */
import * as assert from 'node:assert';
import { EnvTool, SENSITIVE_PATTERNS } from '../src/tools/env_tool.js';

const tool = new EnvTool();

// --- 测试 1：基本属性 ---
function testProperties() {
  assert.strictEqual(tool.name, 'GetEnv');
  assert.strictEqual(tool.isReadOnly(), true);
  assert.strictEqual(tool.isConcurrencySafe(), true);
  console.log('  ✓ 工具属性正确（只读、并发安全）');
}

// --- 测试 2：读取存在的环境变量 ---
function testReadExisting() {
  // HOME 几乎在所有系统上都存在
  const result = tool.execute({ key: 'HOME' });
  assert.strictEqual(result.isError, false);
  assert.ok(result.content.length > 0);
  console.log(`  ✓ 读取 HOME=${result.content}`);
}

// --- 测试 3：读取不存在的环境变量 ---
function testReadNonexistent() {
  const result = tool.execute({ key: 'TSCLAUDE_NONEXISTENT_VAR_12345' });
  assert.strictEqual(result.isError, false);
  assert.ok(result.content.includes('未设置'));
  console.log('  ✓ 不存在的变量返回"未设置"');
}

// --- 测试 4：空 key 报错 ---
function testEmptyKey() {
  const result = tool.execute({ key: '' });
  assert.strictEqual(result.isError, true);
  assert.ok(result.content.includes('不能为空'));
  console.log('  ✓ 空 key 正确报错');
}

// --- 测试 5：敏感 key 拒绝 - API_KEY ---
function testBlockApiKey() {
  const result = tool.execute({ key: 'ANTHROPIC_API_KEY' });
  assert.strictEqual(result.isError, true);
  assert.ok(result.content.includes('拒绝访问'));
  assert.ok(result.content.includes('KEY'));
  console.log('  ✓ ANTHROPIC_API_KEY 被拒绝');
}

// --- 测试 6：敏感 key 拒绝 - TOKEN ---
function testBlockToken() {
  const result = tool.execute({ key: 'GITHUB_TOKEN' });
  assert.strictEqual(result.isError, true);
  assert.ok(result.content.includes('TOKEN'));
  console.log('  ✓ GITHUB_TOKEN 被拒绝');
}

// --- 测试 7：敏感 key 拒绝 - SECRET ---
function testBlockSecret() {
  const result = tool.execute({ key: 'AWS_SECRET_ACCESS' });
  assert.strictEqual(result.isError, true);
  console.log('  ✓ AWS_SECRET_ACCESS 被拒绝');
}

// --- 测试 8：敏感 key 拒绝 - PASSWORD ---
function testBlockPassword() {
  const result = tool.execute({ key: 'DB_PASSWORD' });
  assert.strictEqual(result.isError, true);
  console.log('  ✓ DB_PASSWORD 被拒绝');
}

// --- 测试 9：敏感 key 大小写不敏感 ---
function testCaseInsensitive() {
  const result = tool.execute({ key: 'my_secret_var' });
  assert.strictEqual(result.isError, true);
  console.log('  ✓ 大小写不敏感的敏感检测（my_secret_var）');
}

// --- 测试 10：非敏感 key 允许 ---
function testAllowSafe() {
  const result = tool.execute({ key: 'PATH' });
  assert.strictEqual(result.isError, false);
  assert.ok(result.content.length > 0);
  console.log('  ✓ 非敏感 key PATH 允许读取');
}

// --- 测试 11：SENSITIVE_PATTERNS 完整性 ---
function testPatternsCompleteness() {
  assert.ok(SENSITIVE_PATTERNS.includes('KEY'));
  assert.ok(SENSITIVE_PATTERNS.includes('TOKEN'));
  assert.ok(SENSITIVE_PATTERNS.includes('SECRET'));
  assert.ok(SENSITIVE_PATTERNS.includes('PASSWORD'));
  assert.ok(SENSITIVE_PATTERNS.includes('AUTH'));
  assert.ok(SENSITIVE_PATTERNS.includes('PRIVATE'));
  console.log(`  ✓ 敏感模式列表包含 ${SENSITIVE_PATTERNS.length} 个关键词`);
}

// --- 测试 12：describeAction ---
function testDescribeAction() {
  const desc = tool.describeAction({ key: 'HOME' });
  assert.ok(desc.includes('HOME'));
  console.log('  ✓ describeAction 正确描述操作');
}

// --- 运行所有测试 ---
console.log('\n=== GetEnv 环境变量工具测试 ===');
testProperties();
testReadExisting();
testReadNonexistent();
testEmptyKey();
testBlockApiKey();
testBlockToken();
testBlockSecret();
testBlockPassword();
testCaseInsensitive();
testAllowSafe();
testPatternsCompleteness();
testDescribeAction();
console.log('全部通过 ✓\n');
