/**
 * 测试：ToolRecommender - 工具使用建议
 *
 * Cycle 37：根据用户意图关键词推荐合适的工具
 */

import { ToolRecommender } from '../src/services/tool_recommender.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 文件读取意图 ──

console.log('文件读取意图');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('帮我读取 src/main.ts 的内容');
  assert(tools.some(t => t.name === 'Read'), '推荐 Read');
}

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('看看这个文件');
  assert(tools.some(t => t.name === 'Read'), '看文件 → Read');
}

// ── 文件编辑意图 ──

console.log('文件编辑意图');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('修改 config.ts 中的配置');
  assert(tools.some(t => t.name === 'Edit'), '修改 → Edit');
}

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('把函数名改为 getData');
  assert(tools.some(t => t.name === 'Edit'), '改名 → Edit');
}

// ── 文件创建意图 ──

console.log('文件创建意图');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('创建一个新文件 utils.ts');
  assert(tools.some(t => t.name === 'Write'), '创建 → Write');
}

// ── 搜索意图 ──

console.log('搜索意图');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('搜索所有包含 TODO 的文件');
  assert(tools.some(t => t.name === 'Grep'), '搜索内容 → Grep');
}

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('查找所有 .ts 文件');
  assert(tools.some(t => t.name === 'Glob'), '查找文件 → Glob');
}

// ── 命令执行意图 ──

console.log('命令执行意图');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('运行 npm test');
  assert(tools.some(t => t.name === 'Bash'), '运行命令 → Bash');
}

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('执行 git status');
  assert(tools.some(t => t.name === 'Bash'), '执行 → Bash');
}

// ── 网页抓取意图 ──

console.log('网页抓取意图');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('帮我看看这个网页的内容 https://example.com');
  assert(tools.some(t => t.name === 'WebFetch'), 'URL → WebFetch');
}

// ── 多工具推荐 ──

console.log('多工具推荐');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('读取文件后修改其中的错误');
  assert(tools.some(t => t.name === 'Read'), '推荐 Read');
  assert(tools.some(t => t.name === 'Edit'), '同时推荐 Edit');
}

// ── 无匹配 ──

console.log('无匹配');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('你觉得今天天气怎么样');
  assertEq(tools.length, 0, '闲聊不推荐工具');
}

// ── 排序（相关性） ──

console.log('排序');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('读取 main.ts 文件');
  if (tools.length > 0) {
    assertEq(tools[0].name, 'Read', '最相关的排第一');
  }
}

// ── 自定义规则 ──

console.log('自定义规则');

{
  const rec = new ToolRecommender();
  rec.addRule({
    patterns: [/部署/, /deploy/, /发布/],
    tool: 'Bash',
    reason: '部署通常需要执行命令',
    score: 0.8,
  });

  const tools = rec.recommend('帮我部署到生产环境');
  assert(tools.some(t => t.name === 'Bash'), '自定义规则匹配');
  assert(tools.some(t => t.reason?.includes('部署')), '原因正确');
}

// ── 英文意图 ──

console.log('英文意图');

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('read the file src/index.ts');
  assert(tools.some(t => t.name === 'Read'), '英文 read → Read');
}

{
  const rec = new ToolRecommender();
  const tools = rec.recommend('search for all usages of useState');
  assert(tools.some(t => t.name === 'Grep'), '英文 search → Grep');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
