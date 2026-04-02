// TodoWrite 工具测试
// 运行方式：npx tsx tests/test_todowrite_tool.ts
//
// 让 AI 能在对话中创建和管理任务列表

import { TodoWriteTool } from '../src/tools/todowrite_tool.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 创建任务
{
  const tool = new TodoWriteTool();
  const result = tool.execute({
    todos: [
      { id: '1', content: '实现登录功能', status: 'pending' },
      { id: '2', content: '编写测试用例', status: 'pending' },
    ],
  });
  assert('创建-不报错', !result.isError);
  assert('创建-包含任务', result.content.includes('实现登录功能'));
  assert('创建-包含任务2', result.content.includes('编写测试用例'));
}

// Test 2: 更新任务状态
{
  const tool = new TodoWriteTool();
  tool.execute({
    todos: [
      { id: '1', content: '实现登录功能', status: 'pending' },
      { id: '2', content: '编写测试', status: 'pending' },
    ],
  });
  // 更新任务状态
  const result = tool.execute({
    todos: [
      { id: '1', content: '实现登录功能', status: 'completed' },
      { id: '2', content: '编写测试', status: 'in_progress' },
    ],
  });
  assert('更新-不报错', !result.isError);
  assert('更新-包含completed', result.content.includes('completed') || result.content.includes('✓'));
}

// Test 3: 工具元信息
{
  const tool = new TodoWriteTool();
  assert('名称-正确', tool.name === 'TodoWrite');
  assert('只读-否', !tool.isReadOnly());
  assert('并发安全-否', !tool.isConcurrencySafe());
  assert('schema-有todos', 'todos' in (tool.inputSchema as any).properties);
}

// Test 4: 空任务列表
{
  const tool = new TodoWriteTool();
  const result = tool.execute({ todos: [] });
  assert('空列表-不报错', !result.isError);
}

// Test 5: 获取当前任务列表
{
  const tool = new TodoWriteTool();
  tool.execute({
    todos: [
      { id: '1', content: 'Task A', status: 'pending' },
      { id: '2', content: 'Task B', status: 'completed' },
      { id: '3', content: 'Task C', status: 'in_progress' },
    ],
  });
  const list = tool.getTodos();
  assert('获取-3个任务', list.length === 3);
  assert('获取-ID正确', list[0].id === '1');
  assert('获取-状态正确', list[1].status === 'completed');
}

// Test 6: 任务必须有 id 和 content
{
  const tool = new TodoWriteTool();
  const result = tool.execute({
    todos: [
      { content: 'No ID task', status: 'pending' },
    ],
  });
  // 应该自动生成 ID 或报错
  assert('无ID-处理', !result.isError || result.content.includes('id'));
}

// Test 7: 支持 in_progress 状态
{
  const tool = new TodoWriteTool();
  const result = tool.execute({
    todos: [
      { id: '1', content: 'Working on it', status: 'in_progress' },
    ],
  });
  assert('进行中-不报错', !result.isError);
  assert('进行中-标记', result.content.includes('in_progress') || result.content.includes('→'));
}

// Test 8: description 字段
{
  const tool = new TodoWriteTool();
  assert('description-非空', tool.description.length > 0);
  assert('description-包含任务', tool.description.includes('任务') || tool.description.includes('todo') || tool.description.includes('task'));
}

console.log(`\ntodowrite_tool tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
