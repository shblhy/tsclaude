/**
 * ToolSearch 测试
 *
 * 核心场景：
 * 1. 基于关键词搜索工具
 * 2. 语义匹配（description 和 searchHint）
 * 3. 返回相关工具列表
 * 4. 支持模糊匹配
 */
import { ToolSearch } from './tool_search.js';
import type { Tool } from '../tools/base.js';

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

// Mock 工具
class MockReadTool implements Tool {
  name = 'Read';
  description = '读取文件内容';
  inputSchema = { type: 'object', properties: {} };
  searchHint = 'read file content';
  execute = async () => ({ content: '', isError: false });
}

class MockWriteTool implements Tool {
  name = 'Write';
  description = '写入文件内容';
  inputSchema = { type: 'object', properties: {} };
  searchHint = 'write file content';
  execute = async () => ({ content: '', isError: false });
}

class MockBashTool implements Tool {
  name = 'Bash';
  description = '执行 shell 命令';
  inputSchema = { type: 'object', properties: {} };
  searchHint = 'execute shell command';
  execute = async () => ({ content: '', isError: false });
}

class MockAgentTool implements Tool {
  name = 'Agent';
  description = '委托子任务给 Agent';
  inputSchema = { type: 'object', properties: {} };
  searchHint = 'delegate work to subagent';
  execute = async () => ({ content: '', isError: false });
}

(async () => {
  const tools = [
    new MockReadTool(),
    new MockWriteTool(),
    new MockBashTool(),
    new MockAgentTool(),
  ];

  const search = new ToolSearch(tools);

  await test('应该根据工具名精确匹配', async () => {
    const results = search.search('Read');
    assert(results.length === 1, `应返回1个结果，实际 ${results.length}`);
    assert(results[0].name === 'Read', '应该是 Read 工具');
  });

  await test('应该根据 description 模糊匹配', async () => {
    const results = search.search('文件');
    assert(results.length >= 2, `应返回至少2个结果（Read/Write），实际 ${results.length}`);
    const names = results.map(t => t.name);
    assert(names.includes('Read'), '应包含 Read');
    assert(names.includes('Write'), '应包含 Write');
  });

  await test('应该根据 searchHint 匹配', async () => {
    const results = search.search('shell');
    assert(results.length >= 1, `应返回至少1个结果，实际 ${results.length}`);
    assert(results[0].name === 'Bash', '应该是 Bash 工具');
  });

  await test('应该支持英文关键词', async () => {
    const results = search.search('delegate');
    assert(results.length >= 1, `应返回至少1个结果，实际 ${results.length}`);
    assert(results[0].name === 'Agent', '应该是 Agent 工具');
  });

  await test('应该返回所有工具（空查询）', async () => {
    const results = search.search('');
    assert(results.length === 4, `应返回4个工具，实际 ${results.length}`);
  });

  await test('应该处理无匹配情况', async () => {
    const results = search.search('xyznonexistent999');
    assert(results.length === 0, `应返回0个结果，实际 ${results.length}`);
  });

  await test('应该按相关度排序', async () => {
    const results = search.search('file');
    assert(results.length >= 2, '应返回多个结果');
    // Read 和 Write 都包含 file，应该排在前面
    const topNames = results.slice(0, 2).map(t => t.name);
    assert(topNames.includes('Read') || topNames.includes('Write'), '前2个应包含 Read 或 Write');
  });

  console.log('\n所有测试通过！');
})();
