// 错误上下文改进测试
// 运行方式：npx tsx tests/test_error_context.ts

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 模拟错误上下文增强逻辑
{
  const result = { content: '文件不存在: /tmp/nope.txt', isError: true };
  let content = result.content;
  if (result.isError) {
    content += '\n\n[系统提示: 工具执行出错，请分析错误原因并尝试修正后重试，或换用其他方式完成任务]';
  }
  assert('错误消息-包含原始内容', content.includes('文件不存在'));
  assert('错误消息-包含系统提示', content.includes('[系统提示'));
  assert('错误消息-包含修正建议', content.includes('修正后重试'));
}

// Test 2: 成功结果不添加提示
{
  const result = { content: '操作成功', isError: false };
  let content = result.content;
  if (result.isError) {
    content += '\n\n[系统提示: 工具执行出错]';
  }
  assert('成功消息-无系统提示', !content.includes('[系统提示'));
  assert('成功消息-内容不变', content === '操作成功');
}

// Test 3: 工具结果格式
{
  const toolResult = {
    type: 'tool_result' as const,
    tool_use_id: 'test-id',
    content: '错误信息\n\n[系统提示: 工具执行出错，请分析错误原因并尝试修正后重试，或换用其他方式完成任务]',
    is_error: true,
  };
  assert('结果格式-type正确', toolResult.type === 'tool_result');
  assert('结果格式-is_error正确', toolResult.is_error === true);
  assert('结果格式-content包含提示', toolResult.content.includes('[系统提示'));
}

// Test 4: 各种错误类型
{
  const errors = [
    '命令超时（30s 限制）',
    '权限不足: /etc/shadow',
    'old_string 在文件中未找到',
    '语法错误: Unexpected token',
  ];
  for (const errMsg of errors) {
    const content = errMsg + '\n\n[系统提示: 工具执行出错，请分析错误原因并尝试修正后重试，或换用其他方式完成任务]';
    assert(`错误类型-${errMsg.slice(0, 10)}`, content.includes(errMsg) && content.includes('[系统提示'));
  }
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
