/**
 * 模糊历史搜索测试
 * 支持模糊匹配、频率统计、智能排序
 *
 * 运行方式：npx tsx tests/test_fuzzy_history_search.ts
 */
import {
  FuzzyHistorySearch,
  type HistoryEntry,
  type SearchResult,
} from '../src/services/fuzzy_history_search.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：精确匹配优先
  {
    const fh = new FuzzyHistorySearch();
    fh.add('git commit');
    fh.add('git push');
    fh.add('git status');
    const results = fh.search('git commit');
    assert('精确匹配-首位', results[0].command === 'git commit', `first=${results[0].command}`);
  }

  // 测试 2：模糊匹配（字符顺序匹配）
  {
    const fh = new FuzzyHistorySearch();
    fh.add('npm install');
    fh.add('npm run build');
    const results = fh.search('nrb'); // n-r-b
    const found = results.some(r => r.command === 'npm run build');
    assert('模糊匹配-nrb找到npm run build', found, `results=${results.map(r => r.command)}`);
  }

  // 测试 3：频率统计影响排序
  {
    const fh = new FuzzyHistorySearch();
    fh.add('ls');
    fh.add('pwd');
    fh.add('ls'); // 重复
    fh.add('ls'); // 重复
    const results = fh.search('l');
    assert('频率-ls排前面', results[0].command === 'ls', `first=${results[0].command}`);
    assert('频率-count=3', results[0].count === 3, `count=${results[0].count}`);
  }

  // 测试 4：最近使用时间影响排序（相同分数和频率时）
  {
    const fh = new FuzzyHistorySearch();
    fh.add('old command');
    // 等待 1ms 确保时间戳不同
    const start = Date.now();
    while (Date.now() === start) { /* spin */ }
    fh.add('new command');
    const results = fh.search('command');
    // 最近的应该排前面（相同匹配度时）
    assert('最近-new排前', results[0].command === 'new command', `first=${results[0].command}`);
  }

  // 测试 5：getStats 返回统计信息
  {
    const fh = new FuzzyHistorySearch();
    fh.add('cmd1');
    fh.add('cmd2');
    fh.add('cmd1');
    const stats = fh.getStats();
    assert('统计-总条目2', stats.totalEntries === 2, `total=${stats.totalEntries}`);
    assert('统计-总执行3', stats.totalExecutions === 3, `exec=${stats.totalExecutions}`);
  }

  // 测试 6：getTopCommands 返回最常用命令
  {
    const fh = new FuzzyHistorySearch();
    fh.add('ls');
    fh.add('pwd');
    fh.add('ls');
    fh.add('cd');
    fh.add('ls');
    const top = fh.getTopCommands(2);
    assert('top-第一名ls', top[0].command === 'ls', `top[0]=${top[0].command}`);
    assert('top-count=3', top[0].count === 3, `count=${top[0].count}`);
  }

  // 测试 7：空查询返回最近命令
  {
    const fh = new FuzzyHistorySearch();
    fh.add('cmd1');
    let t = Date.now();
    while (Date.now() === t) { /* spin */ }
    fh.add('cmd2');
    t = Date.now();
    while (Date.now() === t) { /* spin */ }
    fh.add('cmd3');
    const results = fh.search('');
    assert('空查询-返回最近', results.length > 0);
    assert('空查询-最近是cmd3', results[0].command === 'cmd3', `first=${results[0].command}`);
  }

  // 测试 8：limit 限制结果数量
  {
    const fh = new FuzzyHistorySearch();
    for (let i = 0; i < 20; i++) {
      fh.add(`command${i}`);
    }
    const results = fh.search('command', 5);
    assert('limit-最多5条', results.length === 5, `len=${results.length}`);
  }

  // 测试 9：clear 清空历史
  {
    const fh = new FuzzyHistorySearch();
    fh.add('cmd1');
    fh.add('cmd2');
    fh.clear();
    const results = fh.search('cmd');
    assert('clear-无结果', results.length === 0, `len=${results.length}`);
  }

  // 测试 10：匹配分数计算（精确 > 前缀 > 模糊）
  {
    const fh = new FuzzyHistorySearch();
    fh.add('test');
    fh.add('testing');
    fh.add('contest');
    const results = fh.search('test');
    // 精确匹配 'test' 应该排第一
    assert('分数-精确第一', results[0].command === 'test', `first=${results[0].command}`);
    assert('分数-score最高', results[0].score > results[1].score, `scores=${results.map(r => r.score)}`);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
