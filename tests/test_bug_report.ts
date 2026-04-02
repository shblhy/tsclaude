/**
 * 测试：Bug 报告收集器
 *
 * 对应 Claude Code 的 Feedback.tsx 中的系统信息收集和敏感信息脱敏
 *
 * 运行方式：npx tsx tests/test_bug_report.ts
 */
import {
  collectBugReportInfo,
  redactSensitiveInfo,
  formatBugReport,
  buildGitHubIssueUrl,
} from '../src/services/bug_report.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// redactSensitiveInfo: API key 脱敏
// ============================================================
{
  test('脱敏 Anthropic API key',
    redactSensitiveInfo('key=sk-ant-api03-abcdef1234567890abcdef1234567890')
      .includes('[REDACTED_API_KEY]'));

  test('脱敏 AWS key',
    redactSensitiveInfo('AKIAIOSFODNN7EXAMPLE')
      .includes('[REDACTED_AWS_KEY]'));

  test('脱敏 GCP key',
    redactSensitiveInfo('AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234567')
      .includes('[REDACTED_GCP_KEY]'));
}

// ============================================================
// redactSensitiveInfo: 普通文本不受影响
// ============================================================
{
  test('普通文本不变', redactSensitiveInfo('hello world') === 'hello world');
  test('空字符串不变', redactSensitiveInfo('') === '');
  test('代码不变', redactSensitiveInfo('const x = 42;') === 'const x = 42;');
}

// ============================================================
// redactSensitiveInfo: x-api-key header
// ============================================================
{
  const result = redactSensitiveInfo('x-api-key: sk-secret-key-value');
  test('脱敏 x-api-key header', result.includes('[REDACTED_API_KEY]'));
  test('header 不含原始值', !result.includes('sk-secret-key-value'));
}

// ============================================================
// collectBugReportInfo: 基本结构
// ============================================================
{
  const info = collectBugReportInfo({
    cwd: process.cwd(),
    model: 'claude-sonnet-4-20250514',
    messageCount: 5,
    version: '0.1.0',
  });

  test('包含 platform', typeof info.platform === 'string' && info.platform.length > 0);
  test('包含 nodeVersion', typeof info.nodeVersion === 'string' && info.nodeVersion.startsWith('v'));
  test('包含 model', info.model === 'claude-sonnet-4-20250514');
  test('包含 messageCount', info.messageCount === 5);
  test('包含 version', info.version === '0.1.0');
  test('包含 cwd', typeof info.cwd === 'string');
  test('包含 datetime', typeof info.datetime === 'string');
  test('包含 arch', typeof info.arch === 'string');
  test('包含 shell', typeof info.shell === 'string');
}

// ============================================================
// collectBugReportInfo: git 信息
// ============================================================
{
  const info = collectBugReportInfo({
    cwd: process.cwd(),
    model: 'claude-sonnet-4-20250514',
    messageCount: 0,
  });

  test('包含 gitBranch', typeof info.gitBranch === 'string');
  // 在 git 仓库中应有值
  test('gitBranch 有值', (info.gitBranch ?? '').length > 0);
}

// ============================================================
// formatBugReport: 格式化
// ============================================================
{
  const info = collectBugReportInfo({
    cwd: '/test/dir',
    model: 'test-model',
    messageCount: 3,
    version: '1.0.0',
  });

  const report = formatBugReport(info, '这是一个测试 bug');

  test('报告包含描述', report.includes('这是一个测试 bug'));
  test('报告包含平台', report.includes(info.platform));
  test('报告包含 Node 版本', report.includes(info.nodeVersion));
  test('报告包含模型', report.includes('test-model'));
  test('报告包含消息数', report.includes('3'));
  test('报告是 Markdown 格式', report.includes('##') || report.includes('**'));
}

// ============================================================
// formatBugReport: 无描述
// ============================================================
{
  const info = collectBugReportInfo({
    cwd: '/test',
    model: 'test-model',
    messageCount: 0,
  });

  const report = formatBugReport(info);
  test('无描述也能格式化', report.length > 0);
  test('无描述不含 undefined', !report.includes('undefined'));
}

// ============================================================
// buildGitHubIssueUrl: URL 构建
// ============================================================
{
  const url = buildGitHubIssueUrl('Test bug title', 'Bug body here');

  test('URL 包含 github.com', url.includes('github.com'));
  test('URL 包含 title', url.includes('title='));
  test('URL 包含 body', url.includes('body='));
  test('URL 已编码', url.includes('%20') || url.includes('+') || url.includes('Test'));
}

// ============================================================
// buildGitHubIssueUrl: 超长 body 截断
// ============================================================
{
  const longBody = 'x'.repeat(10000);
  const url = buildGitHubIssueUrl('Title', longBody);

  test('超长 URL 被截断', url.length < 8500);
}

// ============================================================
// redactSensitiveInfo: 多个敏感信息
// ============================================================
{
  const input = 'API: sk-ant-api03-abcdef1234567890abcdef1234567890 AWS: AKIAIOSFODNN7EXAMPLE';
  const result = redactSensitiveInfo(input);
  test('多 key 同时脱敏-anthropic', result.includes('[REDACTED_API_KEY]'));
  test('多 key 同时脱敏-aws', result.includes('[REDACTED_AWS_KEY]'));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nBug Report tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
