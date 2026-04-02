/**
 * 流式响应组装器测试
 * 将增量 SSE chunks 组装为结构化输出
 *
 * 运行方式：npx tsx tests/test_stream_assembler.ts
 */
import {
  StreamAssembler,
  type AssembledResponse,
  type StreamChunk,
} from '../src/services/stream_assembler.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：基础文本 chunks 拼接
  {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: 'Hello, ' });
    asm.push({ type: 'text', text: 'world!' });
    const result = asm.finish();
    assert('基础拼接-文本正确', result.text === 'Hello, world!', `text=${result.text}`);
    assert('基础拼接-已完成', result.done === true, `done=${result.done}`);
  }

  // 测试 2：空流返回空字符串
  {
    const asm = new StreamAssembler();
    const result = asm.finish();
    assert('空流-文本为空', result.text === '', `text=${result.text}`);
    assert('空流-done=true', result.done === true);
  }

  // 测试 3：工具调用 chunks 组装
  {
    const asm = new StreamAssembler();
    asm.push({ type: 'tool_use_start', toolName: 'Bash', toolUseId: 'tu1' });
    asm.push({ type: 'tool_input_delta', toolUseId: 'tu1', delta: '{"comm' });
    asm.push({ type: 'tool_input_delta', toolUseId: 'tu1', delta: 'and":"ls"}' });
    asm.push({ type: 'tool_use_end', toolUseId: 'tu1' });
    const result = asm.finish();
    assert('工具调用-数量', result.toolCalls.length === 1, `len=${result.toolCalls.length}`);
    assert('工具调用-名称', result.toolCalls[0].toolName === 'Bash', `name=${result.toolCalls[0].toolName}`);
    assert('工具调用-输入组装', result.toolCalls[0].rawInput === '{"command":"ls"}', `input=${result.toolCalls[0].rawInput}`);
  }

  // 测试 4：混合文本与工具调用
  {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: '我来执行一下：' });
    asm.push({ type: 'tool_use_start', toolName: 'Read', toolUseId: 'tu2' });
    asm.push({ type: 'tool_input_delta', toolUseId: 'tu2', delta: '{"file_path":"/tmp/x"}' });
    asm.push({ type: 'tool_use_end', toolUseId: 'tu2' });
    const result = asm.finish();
    assert('混合-文本正确', result.text === '我来执行一下：', `text=${result.text}`);
    assert('混合-工具调用', result.toolCalls.length === 1, `len=${result.toolCalls.length}`);
  }

  // 测试 5：多个工具调用
  {
    const asm = new StreamAssembler();
    for (let i = 0; i < 3; i++) {
      asm.push({ type: 'tool_use_start', toolName: `Tool${i}`, toolUseId: `tu${i}` });
      asm.push({ type: 'tool_input_delta', toolUseId: `tu${i}`, delta: `{"id":${i}}` });
      asm.push({ type: 'tool_use_end', toolUseId: `tu${i}` });
    }
    const result = asm.finish();
    assert('多工具-数量3', result.toolCalls.length === 3, `len=${result.toolCalls.length}`);
  }

  // 测试 6：stop_reason 记录
  {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: '完整回答。' });
    asm.push({ type: 'stop', stopReason: 'end_turn' });
    const result = asm.finish();
    assert('stop_reason-记录', result.stopReason === 'end_turn', `reason=${result.stopReason}`);
  }

  // 测试 7：token 用量汇总
  {
    const asm = new StreamAssembler();
    asm.push({ type: 'usage', inputTokens: 100, outputTokens: 50 });
    const result = asm.finish();
    assert('token-input', result.usage.inputTokens === 100, `in=${result.usage.inputTokens}`);
    assert('token-output', result.usage.outputTokens === 50, `out=${result.usage.outputTokens}`);
  }

  // 测试 8：reset 后可重用
  {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: '第一轮' });
    asm.finish();
    asm.reset();
    asm.push({ type: 'text', text: '第二轮' });
    const result = asm.finish();
    assert('reset-第二轮文本', result.text === '第二轮', `text=${result.text}`);
  }

  // 测试 9：工具输入可解析为 JSON（合法情况）
  {
    const asm = new StreamAssembler();
    asm.push({ type: 'tool_use_start', toolName: 'Bash', toolUseId: 'tu9' });
    asm.push({ type: 'tool_input_delta', toolUseId: 'tu9', delta: '{"command":"echo hello","timeout":30}' });
    asm.push({ type: 'tool_use_end', toolUseId: 'tu9' });
    const result = asm.finish();
    const toolCall = result.toolCalls[0];
    let parsed: Record<string, unknown> = {};
    try { parsed = JSON.parse(toolCall.rawInput); } catch {}
    assert('工具输入-可解析JSON', parsed['command'] === 'echo hello', `cmd=${parsed['command']}`);
  }

  // 测试 10：finish 之前 peek 当前状态
  {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: '正在' });
    asm.push({ type: 'text', text: '流式输出' });
    const snapshot = asm.peek();
    assert('peek-文本累积', snapshot.text === '正在流式输出', `text=${snapshot.text}`);
    assert('peek-done=false', snapshot.done === false, `done=${snapshot.done}`);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
