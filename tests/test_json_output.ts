/**
 * 测试：--json 流式 JSON 输出模式
 *
 * 验证 -p 非交互模式下，--json flag 将每个 chunk 封装为 JSONL
 */
import * as assert from 'node:assert';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

// --- 模拟 QueryChunk 类型 ---
class UsageInfo {
  constructor(
    public inputTokens: number,
    public outputTokens: number,
    public cacheReadTokens = 0,
    public cacheCreationTokens = 0,
  ) {}
}

class ToolCallInfo {
  constructor(
    public toolName: string,
    public args: Record<string, unknown>,
    public phase: 'start' | 'end',
    public result?: string,
    public isError?: boolean,
  ) {}
}

class PermissionRequest {
  constructor(
    public id: string,
    public toolName: string,
    public description: string,
  ) {}
}

type QueryChunk = string | UsageInfo | ToolCallInfo | PermissionRequest;

/** 将 QueryChunk 转为 JSON 行（核心逻辑） */
function chunkToJsonLine(chunk: QueryChunk): string {
  if (typeof chunk === 'string') {
    return JSON.stringify({ type: 'text', text: chunk });
  }
  if (chunk instanceof UsageInfo) {
    return JSON.stringify({
      type: 'usage',
      input_tokens: chunk.inputTokens,
      output_tokens: chunk.outputTokens,
      cache_read_tokens: chunk.cacheReadTokens,
      cache_creation_tokens: chunk.cacheCreationTokens,
    });
  }
  if (chunk instanceof ToolCallInfo) {
    return JSON.stringify({
      type: 'tool_use',
      name: chunk.toolName,
      phase: chunk.phase,
      input: chunk.args,
      ...(chunk.result !== undefined && { result: chunk.result }),
      ...(chunk.isError !== undefined && { is_error: chunk.isError }),
    });
  }
  if (chunk instanceof PermissionRequest) {
    return JSON.stringify({
      type: 'permission_request',
      id: chunk.id,
      tool: chunk.toolName,
      description: chunk.description,
    });
  }
  return JSON.stringify({ type: 'unknown', data: String(chunk) });
}

// --- 测试 1：文本 chunk ---
{
  const line = chunkToJsonLine('hello world');
  const parsed = JSON.parse(line);
  test('文本 chunk 类型正确', parsed.type === 'text');
  test('文本 chunk 内容正确', parsed.text === 'hello world');
}

// --- 测试 2：用量 chunk ---
{
  const usage = new UsageInfo(1000, 500, 200, 100);
  const line = chunkToJsonLine(usage);
  const parsed = JSON.parse(line);
  test('用量 chunk 类型正确', parsed.type === 'usage');
  test('用量 input_tokens', parsed.input_tokens === 1000);
  test('用量 output_tokens', parsed.output_tokens === 500);
  test('用量 cache_read_tokens', parsed.cache_read_tokens === 200);
}

// --- 测试 3：工具调用 chunk (start) ---
{
  const tool = new ToolCallInfo('Read', { file_path: '/tmp/x.ts' }, 'start');
  const line = chunkToJsonLine(tool);
  const parsed = JSON.parse(line);
  test('工具 start 类型正确', parsed.type === 'tool_use');
  test('工具 start name', parsed.name === 'Read');
  test('工具 start phase', parsed.phase === 'start');
  test('工具 start input', parsed.input.file_path === '/tmp/x.ts');
  test('工具 start 无 result', parsed.result === undefined);
}

// --- 测试 4：工具调用 chunk (end) ---
{
  const tool = new ToolCallInfo('Read', { file_path: '/tmp/x.ts' }, 'end', '文件内容', false);
  const line = chunkToJsonLine(tool);
  const parsed = JSON.parse(line);
  test('工具 end phase', parsed.phase === 'end');
  test('工具 end result', parsed.result === '文件内容');
  test('工具 end is_error', parsed.is_error === false);
}

// --- 测试 5：权限请求 chunk ---
{
  const perm = new PermissionRequest('perm-1', 'Write', '写入 /tmp/x.ts');
  const line = chunkToJsonLine(perm);
  const parsed = JSON.parse(line);
  test('权限请求类型', parsed.type === 'permission_request');
  test('权限请求 tool', parsed.tool === 'Write');
  test('权限请求 description', parsed.description === '写入 /tmp/x.ts');
}

// --- 测试 6：每行都是合法 JSON ---
{
  const chunks: QueryChunk[] = [
    'hello',
    new UsageInfo(100, 50),
    new ToolCallInfo('Bash', { command: 'ls' }, 'start'),
    new ToolCallInfo('Bash', { command: 'ls' }, 'end', 'file1\nfile2', false),
    new PermissionRequest('p1', 'Write', 'test'),
  ];
  let allValid = true;
  for (const chunk of chunks) {
    try {
      JSON.parse(chunkToJsonLine(chunk));
    } catch {
      allValid = false;
    }
  }
  test('所有 chunk 输出合法 JSON', allValid);
}

// --- 测试 7：空文本 chunk ---
{
  const line = chunkToJsonLine('');
  const parsed = JSON.parse(line);
  test('空文本 chunk', parsed.type === 'text' && parsed.text === '');
}

// --- 测试 8：含特殊字符的文本 ---
{
  const line = chunkToJsonLine('line1\nline2\t"quoted"');
  const parsed = JSON.parse(line);
  test('特殊字符正确转义', parsed.text === 'line1\nline2\t"quoted"');
}

console.log(`\n=== --json 流式输出测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
