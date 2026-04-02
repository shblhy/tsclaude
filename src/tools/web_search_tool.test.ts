/**
 * WebSearchTool 测试
 *
 * 运行: npx tsx src/tools/web_search_tool.test.ts
 */
import { WebSearchTool } from './web_search_tool.js';

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

(async () => {
  const tool = new WebSearchTool();

  await test('应该返回搜索结果', async () => {
    const result = await tool.execute({ query: 'TypeScript' });

    assert(!result.isError, '不应该返回错误');
    assert(result.content.length > 0, '应该有内容');
    assert(result.content.includes('http'), '应该包含 URL');
  });

  await test('应该限制结果数量', async () => {
    const result = await tool.execute({ query: 'JavaScript', max_results: 3 });

    assert(!result.isError, '不应该返回错误');
    const lines = result.content.split('\n').filter(l => l.match(/^\d+\./));
    assert(lines.length <= 3, `结果数应 <=3，实际 ${lines.length}`);
  });

  await test('应该处理无结果情况', async () => {
    const result = await tool.execute({ query: 'xyzabc123nonexistent999' });

    assert(!result.isError, '不应该返回错误');
    // 模拟实现会返回默认结果
    assert(result.content.length > 0, '应该有内容');
  });

  await test('工具属性应该正确', () => {
    assert(tool.name === 'WebSearch', 'name 应该是 WebSearch');
    assert(tool.isConcurrencySafe() === true, '应该是并发安全的');
    assert(tool.isReadOnly() === true, '应该是只读的');
    return Promise.resolve();
  });

  console.log('\n所有测试通过！');
})();
