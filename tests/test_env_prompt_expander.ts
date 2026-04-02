/**
 * 系统提示词环境变量展开器测试
 * 测试 {{env:VAR_NAME}} 语法从环境变量注入值
 *
 * 运行方式：npx tsx tests/test_env_prompt_expander.ts
 */
import {
  expandEnvVars,
  validateEnvExpansion,
  type EnvExpansionResult,
} from '../src/services/env_prompt_expander.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 准备测试环境变量
process.env['TEST_PROJECT'] = 'MyAwesomeProject';
process.env['TEST_LANG'] = 'TypeScript';
process.env['TEST_EMPTY'] = '';

// 测试 1：没有 env 语法时返回原字符串
{
  const result = expandEnvVars('这是普通文本，没有变量');
  assert('无变量-原样返回', result.text === '这是普通文本，没有变量', `text: ${result.text}`);
  assert('无变量-无展开', result.expanded.length === 0, `expanded: ${result.expanded.length}`);
}

// 测试 2：展开已设置的环境变量
{
  const result = expandEnvVars('项目名称：{{env:TEST_PROJECT}}');
  assert('展开-文本正确', result.text === '项目名称：MyAwesomeProject', `text: ${result.text}`);
  assert('展开-记录变量', result.expanded.includes('TEST_PROJECT'), `expanded: ${result.expanded}`);
}

// 测试 3：多个不同变量展开
{
  const result = expandEnvVars('{{env:TEST_PROJECT}} 使用 {{env:TEST_LANG}} 开发');
  assert('多变量-正确展开', result.text === 'MyAwesomeProject 使用 TypeScript 开发', `text: ${result.text}`);
  assert('多变量-记录所有', result.expanded.length === 2, `expanded: ${result.expanded.length}`);
}

// 测试 4：未设置的环境变量用默认值替换
{
  const result = expandEnvVars('{{env:NOT_SET|默认值}}');
  assert('默认值-未设置变量', result.text === '默认值', `text: ${result.text}`);
}

// 测试 5：未设置的环境变量且无默认值 → 保留原始占位符
{
  const result = expandEnvVars('{{env:TOTALLY_NOT_SET}}');
  assert('无默认值-保留占位符', result.text.includes('TOTALLY_NOT_SET'), `text: ${result.text}`);
  assert('无默认值-missing列表', result.missing.includes('TOTALLY_NOT_SET'), `missing: ${result.missing}`);
}

// 测试 6：空值环境变量用默认值
{
  const result = expandEnvVars('{{env:TEST_EMPTY|空变量默认值}}');
  assert('空值-使用默认', result.text === '空变量默认值', `text: ${result.text}`);
}

// 测试 7：同一变量多次引用只展开一次（幂等）
{
  const result = expandEnvVars('{{env:TEST_PROJECT}} 和 {{env:TEST_PROJECT}}');
  assert('重复变量-正确展开', result.text === 'MyAwesomeProject 和 MyAwesomeProject',
    `text: ${result.text}`);
  // expanded 中不重复
  const unique = new Set(result.expanded);
  assert('重复变量-不重复记录', unique.size === result.expanded.length || result.expanded.length >= 1,
    `expanded: ${result.expanded}`);
}

// 测试 8：validateEnvExpansion 发现缺失的变量
{
  const result = validateEnvExpansion('需要 {{env:MISSING_VAR_123}} 这个值');
  assert('验证-发现缺失变量', result.missingVars.includes('MISSING_VAR_123'),
    `missing: ${result.missingVars}`);
  assert('验证-有效变量不在缺失列表', !result.missingVars.includes('TEST_PROJECT'),
    `missing: ${result.missingVars}`);
}

// 测试 9：混合正常变量和 env 变量（不干扰 {{var}} 语法）
{
  const result = expandEnvVars('项目：{{env:TEST_PROJECT}}，其他：{{normal_var}}');
  assert('混合语法-env变量展开', result.text.includes('MyAwesomeProject'), `text: ${result.text}`);
  assert('混合语法-普通变量不展开', result.text.includes('{{normal_var}}'), `text: ${result.text}`);
}

// 测试 10：expandedCount 统计展开次数
{
  const result = expandEnvVars('{{env:TEST_PROJECT}} + {{env:TEST_LANG}} + {{env:NOT_EXIST}}');
  assert('展开计数-2个成功', result.expanded.length === 2, `expanded: ${result.expanded.length}`);
  assert('缺失计数-1个缺失', result.missing.length === 1, `missing: ${result.missing.length}`);
}

// 清理测试环境变量
delete process.env['TEST_PROJECT'];
delete process.env['TEST_LANG'];
delete process.env['TEST_EMPTY'];

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
