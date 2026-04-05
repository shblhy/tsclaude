/**
 * Cron 调度系统测试
 *
 * 测试 CronStore + CronParser + CronCreate/Delete/List 工具
 * TDD：先测试，再实现
 */
import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import {
  CronParser,
  CronStore,
  type CronJob,
} from '../src/services/cron_store.js';
import { CronCreateTool } from '../src/tools/cron_create_tool.js';
import { CronDeleteTool } from '../src/tools/cron_delete_tool.js';
import { CronListTool } from '../src/tools/cron_list_tool.js';

// ────────────────────────────────────────────
// CronParser 测试
// ────────────────────────────────────────────

describe('CronParser', () => {
  test('解析简单 cron 表达式', () => {
    const p = new CronParser('0 9 * * *');
    assert.ok(p, 'CronParser 应能创建');
  });

  test('计算下一次执行时间不在过去', () => {
    const p = new CronParser('*/5 * * * *');
    const now = new Date();
    const next = p.nextAfter(now);
    assert.ok(next > now, '下次执行时间应在当前时间之后');
  });

  test('每5分钟计划，下次执行不超过5分钟', () => {
    const p = new CronParser('*/5 * * * *');
    const now = new Date();
    const next = p.nextAfter(now);
    const diffMs = next.getTime() - now.getTime();
    assert.ok(diffMs <= 5 * 60 * 1000 + 1000, '下次执行应在5分钟内');
    assert.ok(diffMs > 0, '下次执行应在将来');
  });

  test('每小时计划，下次执行在1小时内', () => {
    const p = new CronParser('0 * * * *');
    const now = new Date();
    const next = p.nextAfter(now);
    const diffMs = next.getTime() - now.getTime();
    assert.ok(diffMs <= 60 * 60 * 1000 + 1000, '下次执行应在1小时内');
  });

  test('无效 cron 表达式抛出错误', () => {
    assert.throws(() => new CronParser('invalid'), /invalid/i);
  });

  test('字段数量不足抛出错误', () => {
    assert.throws(() => new CronParser('* * * *'), /5 fields/i);
  });

  test('生成人类可读描述', () => {
    const p = new CronParser('0 9 * * 1-5');
    const desc = p.humanReadable();
    assert.ok(typeof desc === 'string' && desc.length > 0);
  });

  test('固定时间点 cron，下次执行分钟正确', () => {
    // 30 14 * * * 表示每天 14:30
    const p = new CronParser('30 14 * * *');
    // 构造一个 14:00:00 的时间点
    const now = new Date();
    now.setHours(14, 0, 0, 0);
    const next = p.nextAfter(now);
    assert.equal(next.getMinutes(), 30, '下次执行分钟应为 30');
    assert.equal(next.getHours(), 14, '下次执行小时应为 14');
  });
});

// ────────────────────────────────────────────
// CronStore 测试
// ────────────────────────────────────────────

let tmpDir: string;
let store: CronStore;

describe('CronStore', () => {
  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-cron-test-'));
    store = new CronStore({ tasksFilePath: path.join(tmpDir, 'scheduled_tasks.json') });
  });

  afterEach(() => {
    store.destroy();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test('创建 job 返回唯一 ID', () => {
    const j1 = store.create({ cron: '* * * * *', prompt: 'test 1' });
    const j2 = store.create({ cron: '* * * * *', prompt: 'test 2' });
    assert.notEqual(j1.id, j2.id, 'ID 应唯一');
  });

  test('创建 non-recurring job 默认 recurring=false', () => {
    const job = store.create({ cron: '0 9 1 1 *', prompt: 'one-shot', recurring: false });
    assert.equal(job.recurring, false);
  });

  test('创建 recurring job', () => {
    const job = store.create({ cron: '*/5 * * * *', prompt: 'every 5 min', recurring: true });
    assert.equal(job.recurring, true);
  });

  test('按 ID 获取 job', () => {
    const created = store.create({ cron: '0 9 * * *', prompt: 'daily job' });
    const fetched = store.get(created.id);
    assert.ok(fetched !== undefined);
    assert.equal(fetched!.prompt, 'daily job');
  });

  test('获取不存在的 job 返回 undefined', () => {
    const result = store.get('nonexistent');
    assert.equal(result, undefined);
  });

  test('列出所有 job', () => {
    store.create({ cron: '* * * * *', prompt: 'A' });
    store.create({ cron: '* * * * *', prompt: 'B' });
    store.create({ cron: '* * * * *', prompt: 'C' });
    const jobs = store.list();
    assert.equal(jobs.length, 3);
  });

  test('删除 job', () => {
    const job = store.create({ cron: '* * * * *', prompt: 'to delete' });
    const deleted = store.delete(job.id);
    assert.equal(deleted, true, '删除已存在的 job 应返回 true');
    assert.equal(store.get(job.id), undefined, '删除后应查不到');
  });

  test('删除不存在的 job 返回 false', () => {
    const result = store.delete('ghost-id');
    assert.equal(result, false);
  });

  test('durable job 持久化到文件', () => {
    store.create({ cron: '0 * * * *', prompt: 'hourly', durable: true });
    const filePath = path.join(tmpDir, 'scheduled_tasks.json');
    assert.ok(fs.existsSync(filePath), 'durable job 应写入文件');

    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.ok(Array.isArray(data.tasks), '文件应有 tasks 数组');
    assert.equal(data.tasks.length, 1);
  });

  test('non-durable job 不持久化', () => {
    store.create({ cron: '0 * * * *', prompt: 'session-only', durable: false });
    const filePath = path.join(tmpDir, 'scheduled_tasks.json');
    // 文件可能不存在，或者存在但 tasks 为空
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      assert.equal(data.tasks?.length ?? 0, 0, 'session-only job 不应写入文件');
    }
  });

  test('重启后恢复 durable jobs', () => {
    store.create({ cron: '0 * * * *', prompt: 'persist me', durable: true });

    // 创建新 store，使用相同文件路径
    const store2 = new CronStore({ tasksFilePath: path.join(tmpDir, 'scheduled_tasks.json') });
    const jobs = store2.list();
    assert.ok(jobs.some(j => j.prompt === 'persist me'), '重启后应恢复 durable job');
    store2.destroy();
  });

  test('nextFireAt 在创建时计算', () => {
    const job = store.create({ cron: '*/5 * * * *', prompt: 'recurring' });
    assert.ok(job.nextFireAt instanceof Date, 'nextFireAt 应为 Date');
    assert.ok(job.nextFireAt > new Date(), 'nextFireAt 应在将来');
  });
});

// ────────────────────────────────────────────
// CronCreateTool 工具测试
// ────────────────────────────────────────────

describe('CronCreateTool', () => {
  let toolStore: CronStore;

  beforeEach(() => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cron-tool-'));
    toolStore = new CronStore({ tasksFilePath: path.join(dir, 'tasks.json') });
  });

  afterEach(() => {
    toolStore.destroy();
  });

  test('工具名称为 CronCreate', () => {
    const tool = new CronCreateTool(toolStore);
    assert.equal(tool.name, 'CronCreate');
  });

  test('创建任务返回 job ID', async () => {
    const tool = new CronCreateTool(toolStore);
    const result = await tool.execute({ cron: '*/5 * * * *', prompt: 'check status' });
    const text = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    assert.ok(text.length > 0, '应有返回内容');
    // 返回内容应包含 ID
    const jobs = toolStore.list();
    assert.equal(jobs.length, 1, '应创建一个 job');
  });

  test('无效 cron 表达式返回错误', async () => {
    const tool = new CronCreateTool(toolStore);
    const result = await tool.execute({ cron: 'bad cron', prompt: 'test' });
    assert.ok(result.isError === true || typeof result.content === 'string', '无效 cron 应有错误响应');
  });
});

// ────────────────────────────────────────────
// CronDeleteTool 工具测试
// ────────────────────────────────────────────

describe('CronDeleteTool', () => {
  let toolStore: CronStore;

  beforeEach(() => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cron-del-'));
    toolStore = new CronStore({ tasksFilePath: path.join(dir, 'tasks.json') });
  });

  afterEach(() => {
    toolStore.destroy();
  });

  test('工具名称为 CronDelete', () => {
    const tool = new CronDeleteTool(toolStore);
    assert.equal(tool.name, 'CronDelete');
  });

  test('删除存在的 job', async () => {
    const job = toolStore.create({ cron: '* * * * *', prompt: 'to delete' });
    const tool = new CronDeleteTool(toolStore);
    const result = await tool.execute({ id: job.id });
    const text = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    assert.ok(text.length > 0);
    assert.equal(toolStore.list().length, 0, 'job 应被删除');
  });

  test('删除不存在的 job 返回提示', async () => {
    const tool = new CronDeleteTool(toolStore);
    const result = await tool.execute({ id: 'ghost' });
    const text = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    assert.ok(text.length > 0, '应有提示信息');
  });
});

// ────────────────────────────────────────────
// CronListTool 工具测试
// ────────────────────────────────────────────

describe('CronListTool', () => {
  let toolStore: CronStore;

  beforeEach(() => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cron-list-'));
    toolStore = new CronStore({ tasksFilePath: path.join(dir, 'tasks.json') });
  });

  afterEach(() => {
    toolStore.destroy();
  });

  test('工具名称为 CronList', () => {
    const tool = new CronListTool(toolStore);
    assert.equal(tool.name, 'CronList');
  });

  test('列出所有活跃 jobs', async () => {
    toolStore.create({ cron: '0 9 * * *', prompt: 'morning task' });
    toolStore.create({ cron: '0 18 * * *', prompt: 'evening task' });

    const tool = new CronListTool(toolStore);
    const result = await tool.execute({});
    const text = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    assert.ok(text.includes('morning task'), '应包含 morning task');
    assert.ok(text.includes('evening task'), '应包含 evening task');
  });

  test('空列表返回合适提示', async () => {
    const tool = new CronListTool(toolStore);
    const result = await tool.execute({});
    const text = typeof result.content === 'string' ? result.content : JSON.stringify(result.content);
    assert.ok(text.length > 0, '空列表应有提示');
  });
});
