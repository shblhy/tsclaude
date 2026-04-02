/**
 * 测试 Debug Filter 调试过滤器
 *
 * 对应 Claude Code 的 src/utils/debugFilter.ts
 * 调试日志分类提取与过滤
 *
 * 运行方式：npx tsx tests/test_debug_filter.ts
 */

// ── 测试辅助 ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond: boolean, msg: string) {
  if (cond) { passed++; }
  else { failed++; console.error(`  FAIL: ${msg}`); }
}

// ── 导入模块 ────────────────────────────────────────────────
async function runTests() {
  const {
    parseDebugFilter,
    extractDebugCategories,
    shouldShowDebugCategories,
    shouldShowDebugMessage,
  } = await import('../src/services/debug_filter.js');

  // === parseDebugFilter 测试 ===

  // Test 1: 空/无效输入
  console.log('Test 1: parseDebugFilter 空输入');
  assert(parseDebugFilter(undefined) === null, 'undefined');
  assert(parseDebugFilter('') === null, '空字符串');
  assert(parseDebugFilter('  ') === null, '纯空白');

  // Test 2: 包含模式
  console.log('Test 2: parseDebugFilter 包含模式');
  {
    const f = parseDebugFilter('api,hooks');
    assert(f !== null, '非 null');
    assert(f!.include.length === 2, '两个包含项');
    assert(f!.include[0] === 'api', '第一个是 api');
    assert(f!.include[1] === 'hooks', '第二个是 hooks');
    assert(f!.exclude.length === 0, '无排除项');
    assert(f!.isExclusive === false, '非排除模式');
  }

  // Test 3: 排除模式
  console.log('Test 3: parseDebugFilter 排除模式');
  {
    const f = parseDebugFilter('!1p,!file');
    assert(f !== null, '非 null');
    assert(f!.include.length === 0, '无包含项');
    assert(f!.exclude.length === 2, '两个排除项');
    assert(f!.exclude[0] === '1p', '排除 1p');
    assert(f!.exclude[1] === 'file', '排除 file');
    assert(f!.isExclusive === true, '排除模式');
  }

  // Test 4: 混合模式（无效）
  console.log('Test 4: parseDebugFilter 混合模式');
  assert(parseDebugFilter('api,!file') === null, '混合 include/exclude 返回 null');

  // Test 5: 大小写归一化
  console.log('Test 5: parseDebugFilter 大小写');
  {
    const f = parseDebugFilter('API,Hooks');
    assert(f !== null && f.include[0] === 'api', 'API → api');
    assert(f !== null && f.include[1] === 'hooks', 'Hooks → hooks');
  }

  // Test 6: 带空格
  console.log('Test 6: parseDebugFilter 带空格');
  {
    const f = parseDebugFilter(' api , hooks ');
    assert(f !== null && f.include.length === 2, '空格被 trim');
  }

  // === extractDebugCategories 测试 ===

  // Test 7: "category: message" 模式
  console.log('Test 7: extractDebugCategories 冒号前缀');
  {
    const cats = extractDebugCategories('api: fetching data');
    assert(cats.includes('api'), '提取到 api');
  }

  // Test 8: [CATEGORY] 模式
  console.log('Test 8: extractDebugCategories 方括号');
  {
    const cats = extractDebugCategories('[HOOKS] running hook');
    assert(cats.includes('hooks'), '提取到 hooks（小写）');
  }

  // Test 9: MCP server 模式
  console.log('Test 9: extractDebugCategories MCP');
  {
    const cats = extractDebugCategories('MCP server "my-tool": connected');
    assert(cats.includes('mcp'), '提取到 mcp');
    assert(cats.includes('my-tool'), '提取到 server 名');
  }

  // Test 10: 1P event 模式
  console.log('Test 10: extractDebugCategories 1P event');
  {
    const cats = extractDebugCategories('[ANT-ONLY] 1P event: tengu_timer');
    assert(cats.includes('ant-only'), '提取到 ant-only');
    assert(cats.includes('1p'), '提取到 1p');
  }

  // Test 11: 无分类
  console.log('Test 11: extractDebugCategories 无分类');
  {
    const cats = extractDebugCategories('just a plain message');
    assert(cats.length === 0, '无分类返回空数组');
  }

  // Test 12: 去重
  console.log('Test 12: extractDebugCategories 去重');
  {
    // 不会出现重复
    const cats = extractDebugCategories('[api] api: something');
    const uniqueCats = new Set(cats);
    assert(cats.length === uniqueCats.size, '无重复分类');
  }

  // === shouldShowDebugCategories 测试 ===

  // Test 13: 无 filter 显示一切
  console.log('Test 13: shouldShowDebugCategories 无 filter');
  assert(shouldShowDebugCategories(['api'], null) === true, '无 filter 显示');
  assert(shouldShowDebugCategories([], null) === true, '无 filter 空分类也显示');

  // Test 14: 包含模式匹配
  console.log('Test 14: shouldShowDebugCategories 包含模式');
  {
    const f = parseDebugFilter('api,hooks')!;
    assert(shouldShowDebugCategories(['api'], f) === true, 'api 匹配');
    assert(shouldShowDebugCategories(['hooks'], f) === true, 'hooks 匹配');
    assert(shouldShowDebugCategories(['file'], f) === false, 'file 不匹配');
    assert(shouldShowDebugCategories([], f) === false, '空分类不匹配');
  }

  // Test 15: 排除模式匹配
  console.log('Test 15: shouldShowDebugCategories 排除模式');
  {
    const f = parseDebugFilter('!1p,!file')!;
    assert(shouldShowDebugCategories(['api'], f) === true, 'api 不在排除列表');
    assert(shouldShowDebugCategories(['1p'], f) === false, '1p 被排除');
    assert(shouldShowDebugCategories(['file'], f) === false, 'file 被排除');
    assert(shouldShowDebugCategories([], f) === false, '空分类被排除');
  }

  // Test 16: 多分类部分匹配
  console.log('Test 16: shouldShowDebugCategories 多分类');
  {
    const f = parseDebugFilter('api')!;
    assert(shouldShowDebugCategories(['hooks', 'api'], f) === true, '有一个匹配就 OK');
  }

  // === shouldShowDebugMessage 端到端测试 ===

  // Test 17: 端到端包含
  console.log('Test 17: shouldShowDebugMessage 端到端包含');
  {
    const f = parseDebugFilter('api')!;
    assert(shouldShowDebugMessage('api: fetching', f) === true, 'api 消息显示');
    assert(shouldShowDebugMessage('[HOOKS] running', f) === false, 'hooks 消息不显示');
  }

  // Test 18: 端到端排除
  console.log('Test 18: shouldShowDebugMessage 端到端排除');
  {
    const f = parseDebugFilter('!mcp')!;
    assert(shouldShowDebugMessage('MCP server "test": ping', f) === false, 'mcp 消息不显示');
    assert(shouldShowDebugMessage('api: ok', f) === true, 'api 消息显示');
  }

  // Test 19: 无 filter 快速路径
  console.log('Test 19: shouldShowDebugMessage 无 filter');
  assert(shouldShowDebugMessage('anything', null) === true, '无 filter 全部显示');

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
