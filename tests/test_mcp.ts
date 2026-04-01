// MCP 客户端测试
// 运行方式：npx tsx tests/test_mcp.ts

import { McpClient, McpToolAdapter } from '../src/services/mcp.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: McpClient 构造
{
  const client = new McpClient('test-server');
  assert('构造-不报错', !!client);
  assert('构造-getTools为空', client.getTools().length === 0);
}

// Test 2: McpToolAdapter 属性
{
  const client = new McpClient('myserver');
  const adapter = new McpToolAdapter(client, 'myserver', {
    name: 'do_stuff',
    description: 'Does something',
    inputSchema: { type: 'object', properties: { x: { type: 'string' } } },
  });
  assert('adapter-name格式', adapter.name === 'mcp__myserver__do_stuff');
  assert('adapter-描述', adapter.description === 'Does something');
  assert('adapter-非只读', !adapter.isReadOnly());
  assert('adapter-非并发安全', !adapter.isConcurrencySafe());
}

// Test 3: McpToolAdapter describeAction
{
  const client = new McpClient('srv');
  const adapter = new McpToolAdapter(client, 'srv', { name: 'tool1' });
  const desc = adapter.describeAction({ foo: 'bar' });
  assert('describeAction-包含服务名', desc.includes('srv'));
  assert('describeAction-包含工具名', desc.includes('tool1'));
}

// Test 4: McpToolAdapter 默认 schema
{
  const client = new McpClient('s');
  const adapter = new McpToolAdapter(client, 's', { name: 't' });
  const schema = adapter.inputSchema as any;
  assert('默认schema-type', schema.type === 'object');
}

// Test 5: McpToolAdapter 默认描述
{
  const client = new McpClient('s');
  const adapter = new McpToolAdapter(client, 's', { name: 'mytool' });
  assert('默认描述-包含工具名', adapter.description.includes('mytool'));
}

// Test 6: 连接不存在的进程会报错
async function testBadConnect() {
  const client = new McpClient('bad');
  try {
    await client.connect('/nonexistent/binary', []);
    assert('连接不存在-应报错', false);
  } catch (e: any) {
    assert('连接不存在-报错', true);
  }
  client.disconnect();
}

testBadConnect().then(() => {
  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
});
