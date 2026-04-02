/**
 * CLAUDE.md 加载报告器测试
 * 测试各层来源显示、token 统计和格式化报告
 *
 * 运行方式：npx tsx tests/test_claudemd_reporter.ts
 */
import {
  ClaudeMdReporter,
  type ClaudeMdLoadReport,
  formatLoadReport,
} from '../src/services/claudemd_reporter.js';
import type { ClaudeMdEntry } from '../src/services/claudemd.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

const mockEntries: ClaudeMdEntry[] = [
  {
    content: '# 用户全局指令\n请使用中文交流。',
    source: '/Users/test/.claude/CLAUDE.md',
    type: 'user',
  },
  {
    content: '# 项目指令\n这是一个 TypeScript 项目，使用 TDD 开发。\n\n请遵循代码规范。',
    source: '/Users/test/project/CLAUDE.md',
    type: 'project',
  },
  {
    content: '# 私有本地指令\nAPI Key: 在 .env 文件中。',
    source: '/Users/test/project/CLAUDE.local.md',
    type: 'local',
  },
];

// 测试 1：空条目列表返回空报告
{
  const reporter = new ClaudeMdReporter([]);
  const report = reporter.getReport();
  assert('空条目-报告为空', report.entries.length === 0, `数量: ${report.entries.length}`);
  assert('空条目-总token为0', report.totalTokens === 0, `总token: ${report.totalTokens}`);
}

// 测试 2：生成包含所有条目的报告
{
  const reporter = new ClaudeMdReporter(mockEntries);
  const report = reporter.getReport();
  assert('报告-条目数量正确', report.entries.length === 3, `数量: ${report.entries.length}`);
}

// 测试 3：各条目包含正确的 type 和 source
{
  const reporter = new ClaudeMdReporter(mockEntries);
  const report = reporter.getReport();
  assert('报告-第一条type=user', report.entries[0]?.type === 'user', `type: ${report.entries[0]?.type}`);
  assert('报告-第二条type=project', report.entries[1]?.type === 'project', `type: ${report.entries[1]?.type}`);
  assert('报告-第三条type=local', report.entries[2]?.type === 'local', `type: ${report.entries[2]?.type}`);
}

// 测试 4：各条目 tokens 估算为正数
{
  const reporter = new ClaudeMdReporter(mockEntries);
  const report = reporter.getReport();
  for (const entry of report.entries) {
    assert(`条目-${entry.type}-tokens>0`, entry.tokens > 0, `tokens: ${entry.tokens}`);
  }
}

// 测试 5：totalTokens 等于各条目之和
{
  const reporter = new ClaudeMdReporter(mockEntries);
  const report = reporter.getReport();
  const sum = report.entries.reduce((s, e) => s + e.tokens, 0);
  assert('总token-等于各条目之和', report.totalTokens === sum, `totalTokens=${report.totalTokens}, sum=${sum}`);
}

// 测试 6：各条目有 preview（不超过 80 字符）
{
  const reporter = new ClaudeMdReporter(mockEntries);
  const report = reporter.getReport();
  for (const entry of report.entries) {
    assert(`${entry.type}-preview不超长`, (entry.preview?.length ?? 0) <= 80, `preview长度: ${entry.preview?.length}`);
  }
}

// 测试 7：formatLoadReport 生成可读文本
{
  const reporter = new ClaudeMdReporter(mockEntries);
  const text = formatLoadReport(reporter.getReport());
  assert('格式化报告-非空', text.length > 0, text.slice(0, 50));
  assert('格式化报告-包含user', text.includes('user') || text.includes('用户'), text.slice(0, 200));
  assert('格式化报告-包含project', text.includes('project') || text.includes('项目'), text.slice(0, 200));
}

// 测试 8：formatLoadReport 包含 token 数
{
  const reporter = new ClaudeMdReporter(mockEntries);
  const text = formatLoadReport(reporter.getReport());
  assert('格式化报告-包含token数', text.includes('token') || text.includes('Token'), text.slice(0, 300));
}

// 测试 9：空报告格式化返回空状态提示
{
  const reporter = new ClaudeMdReporter([]);
  const text = formatLoadReport(reporter.getReport());
  assert('空报告-有提示', text.length > 0, '不应为空字符串');
}

// 测试 10：source 路径被正确包含在报告中
{
  const reporter = new ClaudeMdReporter(mockEntries);
  const report = reporter.getReport();
  assert('source路径-正确', report.entries[0]?.source === '/Users/test/.claude/CLAUDE.md',
    `source: ${report.entries[0]?.source}`);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
