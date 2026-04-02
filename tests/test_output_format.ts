/**
 * 测试 OutputFormatter - --output-format text/json/stream-json 三种输出模式
 *
 * 对应 Claude Code 的 --output-format 选项：
 * - text: 默认模式，只输出纯文本
 * - json: 执行完毕后输出最终结果 JSON
 * - stream-json: 实时流式输出 NDJSON（每行一个 JSON 对象）
 */
import * as assert from 'node:assert';
import { describe, it } from 'node:test';

// ── 类型定义（与实现保持一致）──────────────────────────────────────
// 我们会在实现中创建这些，先在测试中定义接口

interface ResultMessage {
  type: 'result';
  subtype: 'success' | 'error_during_execution' | 'error_max_turns';
  result: string;
  session_id: string;
  cost_usd?: number;
  duration_ms?: number;
  usage?: { input_tokens: number; output_tokens: number };
}

interface TextMessage {
  type: 'assistant';
  message: { role: 'assistant'; content: string };
}

interface ToolUseMessage {
  type: 'assistant';
  message: {
    role: 'assistant';
    content: Array<{ type: 'tool_use'; id: string; name: string; input: Record<string, unknown> }>;
  };
}

interface ToolResultMessage {
  type: 'assistant';
  message: {
    role: 'tool';
    content: string;
    tool_use_id: string;
    is_error: boolean;
  };
}

interface SystemMessage {
  type: 'system';
  subtype: string;
  [key: string]: unknown;
}

type OutputMessage = ResultMessage | TextMessage | ToolUseMessage | ToolResultMessage | SystemMessage;

// ── 模拟实现（用于测试）──────────────────────────────────────────

/** 导入实际模块 */
async function loadModule() {
  const mod = await import('../src/services/output_format.js');
  return mod;
}

// ── 测试 ─────────────────────────────────────────────────────────

describe('OutputFormat 类型解析', () => {
  it('应解析有效的输出格式', async () => {
    const { parseOutputFormat } = await loadModule();
    assert.strictEqual(parseOutputFormat('text'), 'text');
    assert.strictEqual(parseOutputFormat('json'), 'json');
    assert.strictEqual(parseOutputFormat('stream-json'), 'stream-json');
  });

  it('应默认为 text', async () => {
    const { parseOutputFormat } = await loadModule();
    assert.strictEqual(parseOutputFormat(undefined), 'text');
    assert.strictEqual(parseOutputFormat(''), 'text');
  });

  it('应拒绝无效格式', async () => {
    const { parseOutputFormat } = await loadModule();
    assert.throws(() => parseOutputFormat('xml'), /不支持的输出格式/);
    assert.throws(() => parseOutputFormat('yaml'), /不支持的输出格式/);
  });
});

describe('OutputFormatter - text 模式', () => {
  it('应只收集文本类消息', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('text');

    fmt.onText('Hello ');
    fmt.onText('world');

    assert.strictEqual(fmt.getTextResult(), 'Hello world');
  });

  it('不应输出工具调用信息', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('text');

    fmt.onText('result');
    fmt.onToolUse('Read', { file_path: '/tmp/a.txt' }, 'start');
    fmt.onToolUse('Read', { file_path: '/tmp/a.txt' }, 'end', 'file content');

    assert.strictEqual(fmt.getTextResult(), 'result');
  });

  it('空输出应返回空字符串', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('text');
    assert.strictEqual(fmt.getTextResult(), '');
  });
});

describe('OutputFormatter - json 模式', () => {
  it('应生成包含 result 的最终 JSON', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('json');

    fmt.onText('Hello world');
    fmt.setSessionId('test-session');
    fmt.setUsage(1000, 500);

    const result = fmt.getFinalJson();
    assert.strictEqual(result.type, 'result');
    assert.strictEqual(result.subtype, 'success');
    assert.strictEqual(result.result, 'Hello world');
    assert.strictEqual(result.session_id, 'test-session');
    assert.deepStrictEqual(result.usage, { input_tokens: 1000, output_tokens: 500 });
  });

  it('应在错误时生成 error_during_execution 子类型', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('json');

    fmt.onText('Something went wrong');
    fmt.setError('error_during_execution');

    const result = fmt.getFinalJson();
    assert.strictEqual(result.subtype, 'error_during_execution');
  });

  it('应在达到最大轮数时生成 error_max_turns 子类型', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('json');

    fmt.onText('Partial result');
    fmt.setError('error_max_turns');

    const result = fmt.getFinalJson();
    assert.strictEqual(result.subtype, 'error_max_turns');
  });

  it('应包含 cost_usd 和 duration_ms', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('json');

    fmt.onText('result');
    fmt.setCost(0.05);
    fmt.setDuration(1500);

    const result = fmt.getFinalJson();
    assert.strictEqual(result.cost_usd, 0.05);
    assert.strictEqual(result.duration_ms, 1500);
  });
});

describe('OutputFormatter - stream-json 模式', () => {
  it('应实时生成 NDJSON 行', async () => {
    const { OutputFormatter } = await loadModule();
    const lines: string[] = [];
    const fmt = new OutputFormatter('stream-json', (line: string) => lines.push(line));

    fmt.onText('Hello');

    assert.strictEqual(lines.length, 1);
    const parsed = JSON.parse(lines[0]);
    assert.strictEqual(parsed.type, 'assistant');
    assert.strictEqual(parsed.message.role, 'assistant');
  });

  it('应流式输出工具调用事件', async () => {
    const { OutputFormatter } = await loadModule();
    const lines: string[] = [];
    const fmt = new OutputFormatter('stream-json', (line: string) => lines.push(line));

    fmt.onToolUse('Bash', { command: 'ls' }, 'start');

    assert.strictEqual(lines.length, 1);
    const parsed = JSON.parse(lines[0]);
    assert.strictEqual(parsed.type, 'assistant');
    assert.ok(Array.isArray(parsed.message.content));
    assert.strictEqual(parsed.message.content[0].type, 'tool_use');
    assert.strictEqual(parsed.message.content[0].name, 'Bash');
  });

  it('应流式输出工具结果', async () => {
    const { OutputFormatter } = await loadModule();
    const lines: string[] = [];
    const fmt = new OutputFormatter('stream-json', (line: string) => lines.push(line));

    fmt.onToolResult('tool-123', 'file contents here', false);

    assert.strictEqual(lines.length, 1);
    const parsed = JSON.parse(lines[0]);
    assert.strictEqual(parsed.type, 'assistant');
    assert.strictEqual(parsed.message.role, 'tool');
    assert.strictEqual(parsed.message.tool_use_id, 'tool-123');
    assert.strictEqual(parsed.message.is_error, false);
  });

  it('应流式输出 usage 事件', async () => {
    const { OutputFormatter } = await loadModule();
    const lines: string[] = [];
    const fmt = new OutputFormatter('stream-json', (line: string) => lines.push(line));

    fmt.onUsage(1000, 500, 200, 50);

    assert.strictEqual(lines.length, 1);
    const parsed = JSON.parse(lines[0]);
    assert.strictEqual(parsed.type, 'system');
    assert.strictEqual(parsed.subtype, 'usage');
    assert.strictEqual(parsed.usage.input_tokens, 1000);
    assert.strictEqual(parsed.usage.output_tokens, 500);
  });

  it('应在结束时输出 result 行', async () => {
    const { OutputFormatter } = await loadModule();
    const lines: string[] = [];
    const fmt = new OutputFormatter('stream-json', (line: string) => lines.push(line));

    fmt.onText('Hello');
    fmt.setSessionId('sid');
    fmt.finish();

    const lastLine = JSON.parse(lines[lines.length - 1]);
    assert.strictEqual(lastLine.type, 'result');
    assert.strictEqual(lastLine.subtype, 'success');
    assert.strictEqual(lastLine.result, 'Hello');
    assert.strictEqual(lastLine.session_id, 'sid');
  });

  it('每行应为有效的 JSON', async () => {
    const { OutputFormatter } = await loadModule();
    const lines: string[] = [];
    const fmt = new OutputFormatter('stream-json', (line: string) => lines.push(line));

    fmt.onText('text1');
    fmt.onText('text2');
    fmt.onToolUse('Read', { file_path: '/a.txt' }, 'start');
    fmt.onToolResult('id-1', 'content', false);
    fmt.onUsage(100, 50);
    fmt.finish();

    for (const line of lines) {
      assert.doesNotThrow(() => JSON.parse(line), `无效 JSON: ${line}`);
    }
    assert.ok(lines.length >= 5, `应至少有 5 行，实际 ${lines.length}`);
  });

  it('无输出回调时不应抛出', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('stream-json');
    assert.doesNotThrow(() => {
      fmt.onText('hello');
      fmt.finish();
    });
  });
});

describe('OutputFormatter - 系统消息', () => {
  it('stream-json 模式应输出系统消息', async () => {
    const { OutputFormatter } = await loadModule();
    const lines: string[] = [];
    const fmt = new OutputFormatter('stream-json', (line: string) => lines.push(line));

    fmt.onSystem('init', { model: 'claude-sonnet-4-6', cwd: '/tmp' });

    assert.strictEqual(lines.length, 1);
    const parsed = JSON.parse(lines[0]);
    assert.strictEqual(parsed.type, 'system');
    assert.strictEqual(parsed.subtype, 'init');
    assert.strictEqual(parsed.model, 'claude-sonnet-4-6');
  });

  it('text 模式应忽略系统消息', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('text');
    assert.doesNotThrow(() => {
      fmt.onSystem('init', { model: 'claude-sonnet-4-6' });
    });
    assert.strictEqual(fmt.getTextResult(), '');
  });
});

describe('OutputFormatter - 权限请求', () => {
  it('stream-json 模式应输出权限请求', async () => {
    const { OutputFormatter } = await loadModule();
    const lines: string[] = [];
    const fmt = new OutputFormatter('stream-json', (line: string) => lines.push(line));

    fmt.onPermissionRequest('perm-1', 'Bash', '执行命令: ls -la');

    assert.strictEqual(lines.length, 1);
    const parsed = JSON.parse(lines[0]);
    assert.strictEqual(parsed.type, 'system');
    assert.strictEqual(parsed.subtype, 'permission_request');
    assert.strictEqual(parsed.permission.id, 'perm-1');
    assert.strictEqual(parsed.permission.tool, 'Bash');
  });
});

describe('OutputFormatter - 错误处理', () => {
  it('json 模式下无内容应返回空 result', async () => {
    const { OutputFormatter } = await loadModule();
    const fmt = new OutputFormatter('json');
    const result = fmt.getFinalJson();
    assert.strictEqual(result.result, '');
    assert.strictEqual(result.subtype, 'success');
  });

  it('stream-json finish() 应在有错误时输出错误 result', async () => {
    const { OutputFormatter } = await loadModule();
    const lines: string[] = [];
    const fmt = new OutputFormatter('stream-json', (line: string) => lines.push(line));

    fmt.setError('error_during_execution');
    fmt.finish();

    const lastLine = JSON.parse(lines[lines.length - 1]);
    assert.strictEqual(lastLine.type, 'result');
    assert.strictEqual(lastLine.subtype, 'error_during_execution');
  });
});

describe('formatExitCode - 根据结果确定退出码', () => {
  it('success 应返回 0', async () => {
    const { formatExitCode } = await loadModule();
    assert.strictEqual(formatExitCode('success'), 0);
  });

  it('error_during_execution 应返回 1', async () => {
    const { formatExitCode } = await loadModule();
    assert.strictEqual(formatExitCode('error_during_execution'), 1);
  });

  it('error_max_turns 应返回 2', async () => {
    const { formatExitCode } = await loadModule();
    assert.strictEqual(formatExitCode('error_max_turns'), 2);
  });
});
