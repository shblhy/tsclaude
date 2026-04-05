/**
 * Task 管理系统测试
 *
 * 测试 TaskStore + TaskCreate/Update/List/Get 工具
 * 遵循 TDD：先写测试，再写实现
 */
import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { TaskStore, type Task, type TaskStatus } from '../src/services/task_store.js';
import { TaskCreateTool } from '../src/tools/task_create_tool.js';
import { TaskUpdateTool } from '../src/tools/task_update_tool.js';
import { TaskListTool } from '../src/tools/task_list_tool.js';
import { TaskGetTool } from '../src/tools/task_get_tool.js';

// 测试用临时目录
let tmpDir: string;
let store: TaskStore;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-task-test-'));
  store = new TaskStore(tmpDir);
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

// ────────────────────────────────────────────
// TaskStore 核心存储测试
// ────────────────────────────────────────────

describe('TaskStore', () => {
  test('创建任务返回自增 ID', async () => {
    const t1 = await store.create({ subject: '任务1', description: '描述1' });
    const t2 = await store.create({ subject: '任务2', description: '描述2' });

    assert.equal(t1.id, '1');
    assert.equal(t2.id, '2');
  });

  test('新建任务默认状态为 pending', async () => {
    const task = await store.create({ subject: '测试', description: '...' });
    assert.equal(task.status, 'pending');
    assert.deepEqual(task.blocks, []);
    assert.deepEqual(task.blockedBy, []);
  });

  test('创建任务持久化到文件', async () => {
    const task = await store.create({ subject: '持久化测试', description: '...' });
    const filePath = path.join(tmpDir, `${task.id}.json`);
    assert.ok(fs.existsSync(filePath), '任务文件应该存在');

    const saved = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Task;
    assert.equal(saved.subject, '持久化测试');
  });

  test('列出所有任务', async () => {
    await store.create({ subject: 'A', description: '...' });
    await store.create({ subject: 'B', description: '...' });
    await store.create({ subject: 'C', description: '...' });

    const tasks = await store.list();
    assert.equal(tasks.length, 3);
  });

  test('按 ID 获取任务', async () => {
    const created = await store.create({ subject: '获取测试', description: '详细描述' });
    const fetched = await store.get(created.id);

    assert.ok(fetched !== null);
    assert.equal(fetched!.subject, '获取测试');
    assert.equal(fetched!.description, '详细描述');
  });

  test('获取不存在的任务返回 null', async () => {
    const result = await store.get('999');
    assert.equal(result, null);
  });

  test('更新任务 subject', async () => {
    const task = await store.create({ subject: '原标题', description: '...' });
    await store.update(task.id, { subject: '新标题' });

    const updated = await store.get(task.id);
    assert.equal(updated!.subject, '新标题');
  });

  test('更新任务状态', async () => {
    const task = await store.create({ subject: '任务', description: '...' });
    await store.update(task.id, { status: 'in_progress' });

    const updated = await store.get(task.id);
    assert.equal(updated!.status, 'in_progress');
  });

  test('deleted 状态会删除文件', async () => {
    const task = await store.create({ subject: '待删除', description: '...' });
    const filePath = path.join(tmpDir, `${task.id}.json`);

    await store.update(task.id, { status: 'deleted' });

    assert.ok(!fs.existsSync(filePath), '文件应被删除');
    const result = await store.get(task.id);
    assert.equal(result, null);
  });

  test('设置 owner', async () => {
    const task = await store.create({ subject: '任务', description: '...' });
    await store.update(task.id, { owner: 'agent-1' });

    const updated = await store.get(task.id);
    assert.equal(updated!.owner, 'agent-1');
  });

  test('添加 blocks 依赖关系', async () => {
    const t1 = await store.create({ subject: 'A', description: '...' });
    const t2 = await store.create({ subject: 'B', description: '...' });

    await store.update(t1.id, { addBlocks: [t2.id] });

    const updated1 = await store.get(t1.id);
    const updated2 = await store.get(t2.id);

    assert.ok(updated1!.blocks.includes(t2.id), 't1 应该 blocks t2');
    assert.ok(updated2!.blockedBy.includes(t1.id), 't2 应该 blockedBy t1');
  });

  test('添加 blockedBy 依赖关系', async () => {
    const t1 = await store.create({ subject: 'A', description: '...' });
    const t2 = await store.create({ subject: 'B', description: '...' });

    await store.update(t2.id, { addBlockedBy: [t1.id] });

    const updated1 = await store.get(t1.id);
    const updated2 = await store.get(t2.id);

    assert.ok(updated1!.blocks.includes(t2.id), 't1 应该 blocks t2');
    assert.ok(updated2!.blockedBy.includes(t1.id), 't2 应该 blockedBy t1');
  });

  test('TaskList 过滤已完成的 blockedBy', async () => {
    const t1 = await store.create({ subject: 'prerequisite', description: '...' });
    const t2 = await store.create({ subject: 'dependent', description: '...' });
    await store.update(t2.id, { addBlockedBy: [t1.id] });

    // t2 被 t1 阻止，列表中应显示
    const listBefore = await store.list();
    const t2Before = listBefore.find(t => t.id === t2.id)!;
    assert.ok(t2Before.blockedBy.includes(t1.id));

    // t1 完成后，t2 的 blockedBy 在列表中应为空
    await store.update(t1.id, { status: 'completed' });
    const listAfter = await store.list();
    const t2After = listAfter.find(t => t.id === t2.id)!;
    assert.deepEqual(t2After.blockedBy, [], 'completed 的依赖应从 blockedBy 中过滤');
  });

  test('高水标记防止 ID 重用', async () => {
    const t1 = await store.create({ subject: 'A', description: '...' });
    assert.equal(t1.id, '1');

    await store.update(t1.id, { status: 'deleted' });

    const t2 = await store.create({ subject: 'B', description: '...' });
    assert.equal(t2.id, '2', 'ID 不应重用已删除任务的 ID');
  });

  test('支持 metadata', async () => {
    const task = await store.create({
      subject: '元数据测试',
      description: '...',
      metadata: { priority: 'high', tags: ['urgent'] },
    });

    const fetched = await store.get(task.id);
    assert.deepEqual(fetched!.metadata, { priority: 'high', tags: ['urgent'] });
  });

  test('更新 metadata 合并（不替换）', async () => {
    const task = await store.create({
      subject: '合并测试',
      description: '...',
      metadata: { a: 1, b: 2 },
    });

    await store.update(task.id, { metadata: { b: 99, c: 3 } });

    const updated = await store.get(task.id);
    assert.deepEqual(updated!.metadata, { a: 1, b: 99, c: 3 });
  });

  test('并发创建任务 ID 唯一', async () => {
    const tasks = await Promise.all([
      store.create({ subject: 'p1', description: '...' }),
      store.create({ subject: 'p2', description: '...' }),
      store.create({ subject: 'p3', description: '...' }),
      store.create({ subject: 'p4', description: '...' }),
      store.create({ subject: 'p5', description: '...' }),
    ]);

    const ids = tasks.map(t => t.id);
    const unique = new Set(ids);
    assert.equal(unique.size, 5, '并发创建的 ID 应全部唯一');
  });
});

// ────────────────────────────────────────────
// TaskCreateTool 工具测试
// ────────────────────────────────────────────

describe('TaskCreateTool', () => {
  test('创建任务并返回 id 和 subject', async () => {
    const tool = new TaskCreateTool(store);
    const result = await tool.execute({ subject: '功能开发', description: '实现登录功能' });

    assert.ok(result.content, '应有返回内容');
    const text = typeof result.content === 'string'
      ? result.content
      : JSON.stringify(result.content);
    assert.ok(text.includes('1') || text.includes('功能开发'), '返回内容应包含 id 或标题');
  });

  test('工具名称为 TaskCreate', () => {
    const tool = new TaskCreateTool(store);
    assert.equal(tool.name, 'TaskCreate');
  });

  test('支持 activeForm 和 metadata 参数', async () => {
    const tool = new TaskCreateTool(store);
    await tool.execute({
      subject: '运行测试',
      description: '...',
      activeForm: 'Running tests',
      metadata: { source: 'ci' },
    });

    const task = await store.get('1');
    assert.equal(task!.activeForm, 'Running tests');
    assert.deepEqual(task!.metadata, { source: 'ci' });
  });
});

// ────────────────────────────────────────────
// TaskUpdateTool 工具测试
// ────────────────────────────────────────────

describe('TaskUpdateTool', () => {
  test('工具名称为 TaskUpdate', () => {
    const tool = new TaskUpdateTool(store);
    assert.equal(tool.name, 'TaskUpdate');
  });

  test('更新任务状态为 completed', async () => {
    await store.create({ subject: '待完成', description: '...' });

    const tool = new TaskUpdateTool(store);
    const result = await tool.execute({ taskId: '1', status: 'completed' });

    const task = await store.get('1');
    assert.equal(task!.status, 'completed');
    const text = typeof result.content === 'string'
      ? result.content
      : JSON.stringify(result.content);
    assert.ok(text.length > 0);
  });

  test('更新不存在的任务返回错误', async () => {
    const tool = new TaskUpdateTool(store);
    const result = await tool.execute({ taskId: '999', status: 'completed' });

    const text = typeof result.content === 'string'
      ? result.content
      : JSON.stringify(result.content);
    assert.ok(text.toLowerCase().includes('not found') || text.includes('999') || text.includes('找不到'), '应返回错误信息');
  });
});

// ────────────────────────────────────────────
// TaskListTool 工具测试
// ────────────────────────────────────────────

describe('TaskListTool', () => {
  test('工具名称为 TaskList', () => {
    const tool = new TaskListTool(store);
    assert.equal(tool.name, 'TaskList');
  });

  test('列出所有任务的摘要', async () => {
    await store.create({ subject: '任务A', description: '...' });
    await store.create({ subject: '任务B', description: '...' });

    const tool = new TaskListTool(store);
    const result = await tool.execute({});

    const text = typeof result.content === 'string'
      ? result.content
      : JSON.stringify(result.content);
    assert.ok(text.includes('任务A'), '应包含任务A');
    assert.ok(text.includes('任务B'), '应包含任务B');
  });

  test('空任务列表返回合适提示', async () => {
    const tool = new TaskListTool(store);
    const result = await tool.execute({});

    const text = typeof result.content === 'string'
      ? result.content
      : JSON.stringify(result.content);
    assert.ok(text.length > 0, '空列表也应有返回内容');
  });
});

// ────────────────────────────────────────────
// TaskGetTool 工具测试
// ────────────────────────────────────────────

describe('TaskGetTool', () => {
  test('工具名称为 TaskGet', () => {
    const tool = new TaskGetTool(store);
    assert.equal(tool.name, 'TaskGet');
  });

  test('获取任务完整信息', async () => {
    await store.create({ subject: '详细任务', description: '这是完整描述' });

    const tool = new TaskGetTool(store);
    const result = await tool.execute({ taskId: '1' });

    const text = typeof result.content === 'string'
      ? result.content
      : JSON.stringify(result.content);
    assert.ok(text.includes('详细任务'), '应包含任务标题');
    assert.ok(text.includes('这是完整描述'), '应包含任务描述');
  });

  test('获取不存在的任务', async () => {
    const tool = new TaskGetTool(store);
    const result = await tool.execute({ taskId: '404' });

    const text = typeof result.content === 'string'
      ? result.content
      : JSON.stringify(result.content);
    assert.ok(text.length > 0, '应有返回内容');
  });
});
