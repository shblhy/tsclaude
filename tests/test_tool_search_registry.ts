/**
 * 工具 searchHint 延迟加载测试
 * 测试 ToolSearchRegistry 的注册、查询和按需加载功能
 *
 * 运行方式：npx tsx tests/test_tool_search_registry.ts
 */
import {
  ToolSearchRegistry,
  type ToolSearchEntry,
  scoreToolMatch,
} from '../src/services/tool_search_registry.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 测试 1：空注册表查询返回空数组
{
  const registry = new ToolSearchRegistry();
  const results = registry.search('fix bug');
  assert('空注册表-返回空数组', results.length === 0, `结果: ${JSON.stringify(results)}`);
}

// 测试 2：注册工具并查询
{
  const registry = new ToolSearchRegistry();
  registry.register({
    name: 'Read',
    searchHint: 'read file contents from disk',
    description: 'Read a file from disk',
    isDeferred: false,
  });
  const results = registry.search('read file');
  assert('注册后查询-有结果', results.length > 0, `结果: ${results.map(r => r.name)}`);
  assert('注册后查询-名称正确', results[0]?.name === 'Read', `名称: ${results[0]?.name}`);
}

// 测试 3：searchHint 匹配优于 description 匹配
{
  const registry = new ToolSearchRegistry();
  registry.register({
    name: 'Bash',
    searchHint: 'execute shell commands and scripts',
    description: 'Run any shell command',
    isDeferred: false,
  });
  registry.register({
    name: 'Write',
    searchHint: 'create or overwrite files',
    description: 'Write content to a file',
    isDeferred: false,
  });
  const results = registry.search('execute commands');
  assert('searchHint匹配-Bash排第一', results[0]?.name === 'Bash', `第一: ${results[0]?.name}`);
}

// 测试 4：deferred 工具默认不在常规加载中
{
  const registry = new ToolSearchRegistry();
  registry.register({
    name: 'WebSearch',
    searchHint: 'search the web for current information',
    description: 'Search the internet',
    isDeferred: true,
  });
  registry.register({
    name: 'Bash',
    searchHint: 'execute shell commands',
    description: 'Run commands',
    isDeferred: false,
  });
  const activeTools = registry.getActiveTools();
  assert('deferred工具-不在active列表', !activeTools.some(t => t.name === 'WebSearch'), `active: ${activeTools.map(t => t.name)}`);
  assert('非deferred工具-在active列表', activeTools.some(t => t.name === 'Bash'), `active: ${activeTools.map(t => t.name)}`);
}

// 测试 5：搜索时可以发现 deferred 工具
{
  const registry = new ToolSearchRegistry();
  registry.register({
    name: 'WebSearch',
    searchHint: 'search the web for current news',
    description: 'Search the internet',
    isDeferred: true,
  });
  const results = registry.search('search web news');
  assert('搜索可发现deferred工具', results.some(t => t.name === 'WebSearch'), `结果: ${results.map(r => r.name)}`);
}

// 测试 6：scoreToolMatch 按相关度评分
{
  const entry: ToolSearchEntry = {
    name: 'Read',
    searchHint: 'read and view file contents',
    description: 'Read a file',
    isDeferred: false,
  };
  const score1 = scoreToolMatch('read file', entry);
  const score2 = scoreToolMatch('delete database', entry);
  assert('评分-相关查询分数更高', score1 > score2, `read=${score1}, delete=${score2}`);
}

// 测试 7：多词查询提高精确度
{
  const registry = new ToolSearchRegistry();
  registry.register({ name: 'Grep', searchHint: 'search file content with regex', description: 'Grep tool', isDeferred: false });
  registry.register({ name: 'Glob', searchHint: 'find files by name pattern', description: 'Glob tool', isDeferred: false });
  const results = registry.search('search content regex');
  assert('多词查询-Grep排第一', results[0]?.name === 'Grep', `第一: ${results[0]?.name}, 结果: ${results.map(r => r.name)}`);
}

// 测试 8：topK 限制返回数量
{
  const registry = new ToolSearchRegistry();
  for (let i = 0; i < 10; i++) {
    registry.register({
      name: `Tool${i}`,
      searchHint: `tool ${i} for testing purposes`,
      description: `Tool ${i}`,
      isDeferred: false,
    });
  }
  const results = registry.search('tool testing', { topK: 3 });
  assert('topK限制-最多3个', results.length <= 3, `数量: ${results.length}`);
}

// 测试 9：unregister 后不再出现
{
  const registry = new ToolSearchRegistry();
  registry.register({ name: 'TempTool', searchHint: 'temporary tool for testing', description: 'Temp', isDeferred: false });
  registry.unregister('TempTool');
  const results = registry.search('temporary tool');
  assert('unregister后-不出现', !results.some(r => r.name === 'TempTool'), `结果: ${results.map(r => r.name)}`);
}

// 测试 10：getAllTools 返回所有工具（含 deferred）
{
  const registry = new ToolSearchRegistry();
  registry.register({ name: 'Active', searchHint: 'active tool', description: 'Active', isDeferred: false });
  registry.register({ name: 'Deferred', searchHint: 'deferred tool', description: 'Deferred', isDeferred: true });
  const all = registry.getAllTools();
  assert('getAllTools-含deferred', all.length === 2, `数量: ${all.length}`);
  assert('getAllTools-含active', all.some(t => t.name === 'Active'), `名称: ${all.map(t => t.name)}`);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
