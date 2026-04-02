/**
 * 测试：SnippetManager - 代码片段管理器
 *
 * Cycle 57：CRUD 操作、搜索、标签、持久化格式
 */

import { SnippetManager, type Snippet } from '../src/services/snippet_manager.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 添加和获取 ──

console.log('添加和获取');

{
  const mgr = new SnippetManager();
  mgr.save('hello', 'console.log("hello")', { lang: 'ts' });

  const snippet = mgr.get('hello');
  assert(snippet !== undefined, '获取到 snippet');
  assertEq(snippet!.name, 'hello', '名称正确');
  assertEq(snippet!.code, 'console.log("hello")', '代码正确');
  assertEq(snippet!.lang, 'ts', '语言正确');
}

{
  const mgr = new SnippetManager();
  assertEq(mgr.get('nonexistent'), undefined, '不存在返回 undefined');
}

// ── 列表 ──

console.log('列表');

{
  const mgr = new SnippetManager();
  mgr.save('a', 'code a');
  mgr.save('b', 'code b');
  mgr.save('c', 'code c');

  const list = mgr.list();
  assertEq(list.length, 3, '3 个片段');
  assert(list.some(s => s.name === 'a'), '包含 a');
}

{
  const mgr = new SnippetManager();
  assertEq(mgr.list().length, 0, '空列表');
}

// ── 删除 ──

console.log('删除');

{
  const mgr = new SnippetManager();
  mgr.save('tmp', 'temp code');
  assertEq(mgr.remove('tmp'), true, '删除成功');
  assertEq(mgr.get('tmp'), undefined, '删除后不存在');
  assertEq(mgr.remove('tmp'), false, '重复删除返回 false');
}

// ── 覆盖 ──

console.log('覆盖');

{
  const mgr = new SnippetManager();
  mgr.save('x', 'version 1');
  mgr.save('x', 'version 2');
  assertEq(mgr.get('x')!.code, 'version 2', '覆盖后为新版本');
  assertEq(mgr.list().length, 1, '不重复计数');
}

// ── 搜索 ──

console.log('搜索');

{
  const mgr = new SnippetManager();
  mgr.save('fetch-api', 'fetch(url)', { tags: ['http', 'api'] });
  mgr.save('axios-get', 'axios.get(url)', { tags: ['http'] });
  mgr.save('sort-array', 'arr.sort()', { tags: ['util'] });

  const results = mgr.search('fetch');
  assertEq(results.length, 1, '搜索名称匹配 1 个');
  assertEq(results[0].name, 'fetch-api', '匹配 fetch-api');
}

{
  const mgr = new SnippetManager();
  mgr.save('a', 'console.log("hello")', { tags: ['log'] });
  mgr.save('b', 'process.exit(0)', { tags: ['exit'] });

  const results = mgr.search('hello');
  assertEq(results.length, 1, '搜索代码内容匹配');
}

// ── 按标签过滤 ──

console.log('按标签过滤');

{
  const mgr = new SnippetManager();
  mgr.save('a', 'code a', { tags: ['http', 'api'] });
  mgr.save('b', 'code b', { tags: ['http'] });
  mgr.save('c', 'code c', { tags: ['db'] });

  const httpSnippets = mgr.filterByTag('http');
  assertEq(httpSnippets.length, 2, '2 个 http 标签');

  const dbSnippets = mgr.filterByTag('db');
  assertEq(dbSnippets.length, 1, '1 个 db 标签');

  const noSnippets = mgr.filterByTag('nonexistent');
  assertEq(noSnippets.length, 0, '无匹配标签');
}

// ── 所有标签 ──

console.log('所有标签');

{
  const mgr = new SnippetManager();
  mgr.save('a', 'x', { tags: ['http', 'api'] });
  mgr.save('b', 'y', { tags: ['http', 'db'] });

  const tags = mgr.allTags();
  assertEq(tags.length, 3, '3 个唯一标签');
  assert(tags.includes('http'), '包含 http');
  assert(tags.includes('api'), '包含 api');
  assert(tags.includes('db'), '包含 db');
}

// ── 序列化/反序列化 ──

console.log('序列化/反序列化');

{
  const mgr = new SnippetManager();
  mgr.save('test', 'const x = 1', { lang: 'ts', tags: ['demo'] });

  const json = mgr.toJSON();
  assert(typeof json === 'string', '序列化为字符串');

  const mgr2 = new SnippetManager();
  mgr2.fromJSON(json);
  const snippet = mgr2.get('test');
  assert(snippet !== undefined, '反序列化恢复');
  assertEq(snippet!.code, 'const x = 1', '代码恢复');
  assertEq(snippet!.lang, 'ts', '语言恢复');
}

// ── formatList ──

console.log('formatList');

{
  const mgr = new SnippetManager();
  mgr.save('hello', 'console.log("hello")', { lang: 'ts', tags: ['demo'] });
  mgr.save('sort', 'arr.sort((a,b) => a-b)', { lang: 'ts' });

  const formatted = mgr.formatList();
  assert(formatted.includes('hello'), '包含 hello');
  assert(formatted.includes('sort'), '包含 sort');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
