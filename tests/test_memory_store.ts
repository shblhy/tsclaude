/**
 * 测试：MemoryStore - 持久记忆系统
 *
 * 对应 Claude Code 的 memory 机制：
 * 将用户偏好、反馈、项目信息等持久化到 ~/.tsclaude/memory/ 目录
 * 记忆类型：user, feedback, project, reference
 * 格式：带 frontmatter 的 markdown 文件 + MEMORY.md 索引
 *
 * 运行方式：npx tsx tests/test_memory_store.ts
 */
import { mkdtempSync, rmSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { MemoryStore, type MemoryEntry, type MemoryType } from '../src/infra/memory_store.js';

const tmpDir = mkdtempSync(join(tmpdir(), 'tsclaude-memory-test-'));

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 创建 MemoryStore 实例，目录自动创建
// ============================================================
{
  const memDir = join(tmpDir, 'test1');
  const store = new MemoryStore(memDir);
  assert('目录自动创建', existsSync(memDir));
}

// ============================================================
// Test 2: 保存一条 user 类型的记忆
// ============================================================
{
  const memDir = join(tmpDir, 'test2');
  const store = new MemoryStore(memDir);
  const id = store.save({
    name: 'user_role',
    description: 'User is a senior backend engineer',
    type: 'user',
    content: 'The user is a senior backend engineer specializing in Go and Python.',
  });
  assert('save 返回 id', typeof id === 'string' && id.length > 0);

  // 检查文件是否存在
  const filePath = join(memDir, `${id}.md`);
  assert('文件已创建', existsSync(filePath));

  // 检查文件内容包含 frontmatter
  const content = readFileSync(filePath, 'utf-8');
  assert('包含 frontmatter 分隔符', content.startsWith('---'));
  assert('包含 name', content.includes('name: user_role'));
  assert('包含 type', content.includes('type: user'));
  assert('包含 description', content.includes('description: User is a senior backend engineer'));
  assert('包含正文', content.includes('The user is a senior backend engineer'));
}

// ============================================================
// Test 3: 读取记忆
// ============================================================
{
  const memDir = join(tmpDir, 'test3');
  const store = new MemoryStore(memDir);
  const id = store.save({
    name: 'test_feedback',
    description: 'Avoid trailing summaries',
    type: 'feedback',
    content: 'User prefers terse responses.\n**Why:** They can read diffs.\n**How to apply:** Skip summaries.',
  });

  const entry = store.get(id);
  assert('get 返回非 null', entry !== null);
  assert('get name 正确', entry!.name === 'test_feedback');
  assert('get type 正确', entry!.type === 'feedback');
  assert('get description 正确', entry!.description === 'Avoid trailing summaries');
  assert('get content 包含正文', entry!.content.includes('User prefers terse responses'));
}

// ============================================================
// Test 4: 列出所有记忆
// ============================================================
{
  const memDir = join(tmpDir, 'test4');
  const store = new MemoryStore(memDir);
  store.save({ name: 'mem1', description: 'first', type: 'user', content: 'content 1' });
  store.save({ name: 'mem2', description: 'second', type: 'feedback', content: 'content 2' });
  store.save({ name: 'mem3', description: 'third', type: 'project', content: 'content 3' });

  const all = store.list();
  assert('list 返回 3 条', all.length === 3);
}

// ============================================================
// Test 5: 按类型过滤
// ============================================================
{
  const memDir = join(tmpDir, 'test5');
  const store = new MemoryStore(memDir);
  store.save({ name: 'u1', description: 'user mem', type: 'user', content: 'c1' });
  store.save({ name: 'f1', description: 'feedback mem', type: 'feedback', content: 'c2' });
  store.save({ name: 'u2', description: 'user mem 2', type: 'user', content: 'c3' });

  const users = store.list('user');
  assert('按 user 过滤返回 2 条', users.length === 2);

  const feedbacks = store.list('feedback');
  assert('按 feedback 过滤返回 1 条', feedbacks.length === 1);

  const refs = store.list('reference');
  assert('按 reference 过滤返回 0 条', refs.length === 0);
}

// ============================================================
// Test 6: 更新记忆
// ============================================================
{
  const memDir = join(tmpDir, 'test6');
  const store = new MemoryStore(memDir);
  const id = store.save({ name: 'old_name', description: 'old desc', type: 'user', content: 'old content' });

  const updated = store.update(id, { name: 'new_name', content: 'new content' });
  assert('update 返回 true', updated === true);

  const entry = store.get(id);
  assert('name 已更新', entry!.name === 'new_name');
  assert('content 已更新', entry!.content.includes('new content'));
  assert('type 未变', entry!.type === 'user');
  assert('description 未变', entry!.description === 'old desc');
}

// ============================================================
// Test 7: 删除记忆
// ============================================================
{
  const memDir = join(tmpDir, 'test7');
  const store = new MemoryStore(memDir);
  const id = store.save({ name: 'to_delete', description: 'temp', type: 'project', content: 'tmp' });

  assert('删除前存在', store.get(id) !== null);
  const deleted = store.remove(id);
  assert('remove 返回 true', deleted === true);
  assert('删除后不存在', store.get(id) === null);

  // 再次删除返回 false
  assert('重复删除返回 false', store.remove(id) === false);
}

// ============================================================
// Test 8: 搜索记忆（按关键词）
// ============================================================
{
  const memDir = join(tmpDir, 'test8');
  const store = new MemoryStore(memDir);
  store.save({ name: 'go_expert', description: 'Go expertise', type: 'user', content: 'Expert in Go and microservices' });
  store.save({ name: 'python_pref', description: 'Python preference', type: 'feedback', content: 'Prefers Python for scripts' });
  store.save({ name: 'deploy_info', description: 'Deployment info', type: 'project', content: 'Uses Docker and Kubernetes' });

  const goResults = store.search('Go');
  assert('搜索 Go 找到结果', goResults.length >= 1);
  assert('搜索 Go 匹配正确', goResults.some(e => e.name === 'go_expert'));

  const dockerResults = store.search('Docker');
  assert('搜索 Docker 找到结果', dockerResults.length >= 1);

  const noneResults = store.search('nonexistent_xyz_123');
  assert('搜索不存在的关键词返回空', noneResults.length === 0);
}

// ============================================================
// Test 9: MEMORY.md 索引文件自动更新
// ============================================================
{
  const memDir = join(tmpDir, 'test9');
  const store = new MemoryStore(memDir);
  store.save({ name: 'index_test', description: 'Testing index', type: 'reference', content: 'Some reference' });

  const indexPath = join(memDir, 'MEMORY.md');
  assert('MEMORY.md 已创建', existsSync(indexPath));

  const indexContent = readFileSync(indexPath, 'utf-8');
  assert('索引包含记忆名称', indexContent.includes('index_test'));
  assert('索引包含描述', indexContent.includes('Testing index'));
}

// ============================================================
// Test 10: 删除后 MEMORY.md 索引更新
// ============================================================
{
  const memDir = join(tmpDir, 'test10');
  const store = new MemoryStore(memDir);
  const id1 = store.save({ name: 'keep_me', description: 'kept', type: 'user', content: 'keep' });
  const id2 = store.save({ name: 'delete_me', description: 'to delete', type: 'user', content: 'delete' });

  store.remove(id2);
  const indexContent = readFileSync(join(memDir, 'MEMORY.md'), 'utf-8');
  assert('索引仍包含保留的记忆', indexContent.includes('keep_me'));
  assert('索引不包含已删除的记忆', !indexContent.includes('delete_me'));
}

// ============================================================
// Test 11: get 不存在的 id 返回 null
// ============================================================
{
  const memDir = join(tmpDir, 'test11');
  const store = new MemoryStore(memDir);
  assert('不存在的 id 返回 null', store.get('nonexistent') === null);
}

// ============================================================
// Test 12: frontmatter 解析容错
// ============================================================
{
  const memDir = join(tmpDir, 'test12');
  const store = new MemoryStore(memDir);
  const id = store.save({
    name: 'special: chars "test"',
    description: 'Desc with: colons and "quotes"',
    type: 'project',
    content: 'Content with\nmultiple\nlines',
  });

  const entry = store.get(id);
  assert('特殊字符 name 正确', entry!.name === 'special: chars "test"');
  assert('特殊字符 description 正确', entry!.description === 'Desc with: colons and "quotes"');
  assert('多行 content 正确', entry!.content.includes('multiple'));
}

// ============================================================
// Test 13: 空 store 操作
// ============================================================
{
  const memDir = join(tmpDir, 'test13');
  const store = new MemoryStore(memDir);
  assert('空 list 返回空数组', store.list().length === 0);
  assert('空 search 返回空数组', store.search('anything').length === 0);
}

// ============================================================
// Test 14: 获取 system prompt 片段
// ============================================================
{
  const memDir = join(tmpDir, 'test14');
  const store = new MemoryStore(memDir);
  store.save({ name: 'prompt_test', description: 'For prompt', type: 'user', content: 'User likes TypeScript' });

  const prompt = store.buildSystemPromptSection();
  assert('prompt 包含标题', prompt.includes('# 持久记忆'));
  assert('prompt 包含记忆内容', prompt.includes('User likes TypeScript'));
  assert('prompt 包含记忆名', prompt.includes('prompt_test'));
}

// ============================================================
// Test 15: 空 store 的 system prompt
// ============================================================
{
  const memDir = join(tmpDir, 'test15');
  const store = new MemoryStore(memDir);
  const prompt = store.buildSystemPromptSection();
  assert('空 store 返回空字符串', prompt === '');
}

// ============================================================
// 清理 & 汇总
// ============================================================
rmSync(tmpDir, { recursive: true, force: true });

console.log(`\nmemory store tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
