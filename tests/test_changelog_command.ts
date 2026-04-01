/**
 * 测试：/changelog 命令 - Git 变更日志生成
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 解析 conventional commit 类型 */
function parseCommitType(message: string): { type: string; scope: string; description: string; breaking: boolean } {
  // 格式: type(scope)!: description 或 type!: description 或 type: description
  const match = message.match(/^(\w+)(?:\(([^)]*)\))?(!)?\s*:\s*(.*)$/);
  if (!match) {
    return { type: 'other', scope: '', description: message.trim(), breaking: false };
  }
  return {
    type: match[1].toLowerCase(),
    scope: match[2] || '',
    description: match[4].trim(),
    breaking: match[3] === '!',
  };
}

/** 将 commit 类型映射为中文分类 */
function typeToCategory(type: string): string {
  const map: Record<string, string> = {
    feat: '新功能',
    fix: '修复',
    docs: '文档',
    style: '样式',
    refactor: '重构',
    perf: '性能',
    test: '测试',
    build: '构建',
    ci: 'CI/CD',
    chore: '杂项',
    revert: '回滚',
  };
  return map[type] || '其他';
}

/** 解析 git log 行 */
function parseGitLogLine(line: string): { hash: string; date: string; message: string } | null {
  // 格式: hash|date|message
  const parts = line.split('|');
  if (parts.length < 3) return null;
  return {
    hash: parts[0].trim(),
    date: parts[1].trim(),
    message: parts.slice(2).join('|').trim(),
  };
}

/** 按类型分组 commits */
function groupByType(
  commits: Array<{ hash: string; date: string; message: string }>,
): Map<string, Array<{ hash: string; description: string; scope: string; breaking: boolean }>> {
  const groups = new Map<string, Array<{ hash: string; description: string; scope: string; breaking: boolean }>>();

  for (const c of commits) {
    const parsed = parseCommitType(c.message);
    const category = typeToCategory(parsed.type);
    const list = groups.get(category) || [];
    list.push({
      hash: c.hash,
      description: parsed.description,
      scope: parsed.scope,
      breaking: parsed.breaking,
    });
    groups.set(category, list);
  }

  return groups;
}

/** 格式化变更日志 */
function formatChangelog(
  groups: Map<string, Array<{ hash: string; description: string; scope: string; breaking: boolean }>>,
): string {
  const lines: string[] = [];
  // 排序：新功能 > 修复 > 其他
  const order = ['新功能', '修复', '性能', '重构', '文档', '测试', '构建', 'CI/CD', '样式', '杂项', '回滚', '其他'];
  const sortedKeys = [...groups.keys()].sort((a, b) => {
    const ai = order.indexOf(a);
    const bi = order.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  for (const category of sortedKeys) {
    const items = groups.get(category)!;
    lines.push(`### ${category}`);
    for (const item of items) {
      const scope = item.scope ? `**${item.scope}**: ` : '';
      const breaking = item.breaking ? '⚠️ BREAKING: ' : '';
      lines.push(`- ${breaking}${scope}${item.description} (${item.hash.slice(0, 7)})`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

// --- 测试 1：解析 conventional commit ---
{
  const r = parseCommitType('feat: add new feature');
  test('feat 类型', r.type === 'feat');
  test('feat 描述', r.description === 'add new feature');
  test('feat 无 scope', r.scope === '');
  test('feat 非 breaking', r.breaking === false);
}

// --- 测试 2：带 scope 的 commit ---
{
  const r = parseCommitType('fix(auth): resolve login issue');
  test('fix scope', r.type === 'fix' && r.scope === 'auth');
  test('fix 描述', r.description === 'resolve login issue');
}

// --- 测试 3：breaking change ---
{
  const r = parseCommitType('feat(api)!: change response format');
  test('breaking 标记', r.breaking === true);
  test('breaking 类型', r.type === 'feat');
  test('breaking scope', r.scope === 'api');
}

// --- 测试 4：非 conventional commit ---
{
  const r = parseCommitType('Updated readme file');
  test('非 conventional 类型', r.type === 'other');
  test('非 conventional 描述', r.description === 'Updated readme file');
}

// --- 测试 5：类型映射 ---
{
  test('feat 映射', typeToCategory('feat') === '新功能');
  test('fix 映射', typeToCategory('fix') === '修复');
  test('docs 映射', typeToCategory('docs') === '文档');
  test('refactor 映射', typeToCategory('refactor') === '重构');
  test('perf 映射', typeToCategory('perf') === '性能');
  test('test 映射', typeToCategory('test') === '测试');
  test('unknown 映射', typeToCategory('xyz') === '其他');
}

// --- 测试 6：解析 git log 行 ---
{
  const r = parseGitLogLine('abc1234|2024-01-15|feat: something');
  test('hash', r?.hash === 'abc1234');
  test('date', r?.date === '2024-01-15');
  test('message', r?.message === 'feat: something');
}

// --- 测试 7：含管道符的 message ---
{
  const r = parseGitLogLine('abc1234|2024-01-15|fix: handle a|b case');
  test('管道符消息', r?.message === 'fix: handle a|b case');
}

// --- 测试 8：无效行 ---
{
  const r = parseGitLogLine('incomplete');
  test('无效行返回 null', r === null);
}

// --- 测试 9：按类型分组 ---
{
  const commits = [
    { hash: 'aaa', date: '2024-01-01', message: 'feat: feature 1' },
    { hash: 'bbb', date: '2024-01-02', message: 'fix: bug 1' },
    { hash: 'ccc', date: '2024-01-03', message: 'feat: feature 2' },
    { hash: 'ddd', date: '2024-01-04', message: 'docs: update readme' },
  ];
  const groups = groupByType(commits);
  test('3 个分组', groups.size === 3);
  test('新功能 2 个', groups.get('新功能')?.length === 2);
  test('修复 1 个', groups.get('修复')?.length === 1);
  test('文档 1 个', groups.get('文档')?.length === 1);
}

// --- 测试 10：格式化变更日志 ---
{
  const groups = new Map<string, Array<{ hash: string; description: string; scope: string; breaking: boolean }>>();
  groups.set('新功能', [
    { hash: 'abc1234567', description: 'add search', scope: 'ui', breaking: false },
  ]);
  groups.set('修复', [
    { hash: 'def7890123', description: 'fix crash', scope: '', breaking: false },
  ]);
  const output = formatChangelog(groups);
  test('包含新功能标题', output.includes('### 新功能'));
  test('包含修复标题', output.includes('### 修复'));
  test('包含 scope', output.includes('**ui**:'));
  test('包含短 hash', output.includes('abc1234'));
  test('新功能在修复前', output.indexOf('新功能') < output.indexOf('修复'));
}

// --- 测试 11：breaking change 格式化 ---
{
  const groups = new Map<string, Array<{ hash: string; description: string; scope: string; breaking: boolean }>>();
  groups.set('新功能', [
    { hash: 'xyz', description: 'new api', scope: 'api', breaking: true },
  ]);
  const output = formatChangelog(groups);
  test('breaking 标记显示', output.includes('BREAKING'));
}

// --- 测试 12：空 commits ---
{
  const groups = groupByType([]);
  test('空 commits', groups.size === 0);
}

// --- 测试 13：大写类型 ---
{
  const r = parseCommitType('FEAT: uppercase feature');
  test('大写类型', r.type === 'feat');
}

console.log(`\n=== /changelog 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
