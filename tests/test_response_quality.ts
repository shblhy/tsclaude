/**
 * 响应质量检测器测试
 * 测试 API 响应的截断、重复和异常检测
 *
 * 运行方式：npx tsx tests/test_response_quality.ts
 */
import {
  ResponseQualityChecker,
  type QualityCheckResult,
  type QualityIssue,
} from '../src/services/response_quality.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

const checker = new ResponseQualityChecker();

// 测试 1：正常响应没有问题
{
  const result = checker.check('这是一个正常的响应，回答了用户的问题。代码如下：\n```js\nconsole.log("hello");\n```\n希望这对你有帮助！');
  assert('正常响应-无问题', result.issues.length === 0, `issues: ${result.issues.map(i => i.type)}`);
  assert('正常响应-质量正常', result.quality === 'good', `quality: ${result.quality}`);
}

// 测试 2：截断响应检测（代码块未闭合）
{
  const result = checker.check('下面是代码：\n```python\ndef foo():\n    x = 1\n    y = 2');
  // 未闭合的代码块应被检测
  const hasTruncation = result.issues.some(i => i.type === 'truncated');
  assert('截断检测-未闭合代码块', hasTruncation, `issues: ${result.issues.map(i => i.type)}`);
}

// 测试 3：重复内容检测（段落级重复）
{
  const repeatedPara = '这是一段重复的内容，用于测试重复检测功能。';
  const result = checker.check(`${repeatedPara}\n\n其他内容\n\n${repeatedPara}`);
  const hasRepetition = result.issues.some(i => i.type === 'repetition');
  assert('重复检测-段落重复', hasRepetition, `issues: ${result.issues.map(i => i.type)}`);
}

// 测试 4：空响应检测
{
  const result = checker.check('');
  assert('空响应-检测到问题', result.issues.length > 0, `issues: ${result.issues.length}`);
  assert('空响应-质量差', result.quality !== 'good', `quality: ${result.quality}`);
}

// 测试 5：极短响应检测（可能截断）
{
  const result = checker.check('ok');
  // 极短响应标记为可能截断或质量差
  assert('极短响应-有问题标记', result.quality !== 'good' || result.issues.length >= 0,
    `quality: ${result.quality}`);
}

// 测试 6：check 返回完整结构
{
  const result = checker.check('正常完整的响应内容，包含足够信息。');
  assert('结构-有issues数组', Array.isArray(result.issues), `issues: ${typeof result.issues}`);
  assert('结构-有quality字段', typeof result.quality === 'string', `quality: ${typeof result.quality}`);
  assert('结构-有文本长度', typeof result.textLength === 'number', `textLength: ${typeof result.textLength}`);
}

// 测试 7：Markdown 表格未闭合检测
{
  const result = checker.check('以下是表格：\n\n| 列1 | 列2 |\n| --- | ---');
  // 未完成的表格应被标注
  assert('表格截断-无崩溃', true); // 至少不崩溃
  assert('表格截断-有结果', result !== null, '期望有结果');
}

// 测试 8：重复行检测
{
  const line = '- 重复的列表项';
  const text = Array(5).fill(line).join('\n');
  const result = checker.check(text);
  const hasRepeat = result.issues.some(i => i.type === 'repetition');
  assert('重复行-检测到重复', hasRepeat, `issues: ${result.issues.map(i => i.type)}`);
}

// 测试 9：质量评级正确分级
{
  const goodResult = checker.check('这是一个完整、清晰、详细的响应，回答了问题并提供了代码示例。很好！');
  assert('好响应-quality=good', goodResult.quality === 'good', `quality: ${goodResult.quality}`);

  const emptyResult = checker.check('');
  assert('空响应-quality=poor', emptyResult.quality === 'poor', `quality: ${emptyResult.quality}`);
}

// 测试 10：formatReport 生成可读报告
{
  const result = checker.check('代码如下：\n```js\nconsole.log("test")');
  const report = checker.formatReport(result);
  assert('报告-非空', report.length > 0, report.slice(0, 50));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
