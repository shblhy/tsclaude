/**
 * 测试：/lint 命令 - 基本代码质量检查
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

interface LintIssue {
  line: number;
  column: number;
  severity: 'warn' | 'error';
  rule: string;
  message: string;
}

/** 检测过长行 */
function checkLongLines(lines: string[], maxLen: number = 120): LintIssue[] {
  const issues: LintIssue[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].length > maxLen) {
      issues.push({
        line: i + 1,
        column: maxLen + 1,
        severity: 'warn',
        rule: 'max-line-length',
        message: `行长度 ${lines[i].length} 超过 ${maxLen}`,
      });
    }
  }
  return issues;
}

/** 检测 console.log 残留 */
function checkConsoleLogs(lines: string[]): LintIssue[] {
  const issues: LintIssue[] = [];
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/console\.(log|debug|warn|error)\s*\(/);
    if (match) {
      // 跳过注释行
      const trimmed = lines[i].trimStart();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) continue;
      issues.push({
        line: i + 1,
        column: lines[i].indexOf(match[0]) + 1,
        severity: 'warn',
        rule: 'no-console',
        message: `发现 ${match[0].slice(0, -1)}()`,
      });
    }
  }
  return issues;
}

/** 检测 TODO/FIXME/HACK 注释 */
function checkTodoComments(lines: string[]): LintIssue[] {
  const issues: LintIssue[] = [];
  const pattern = /\b(TODO|FIXME|HACK|XXX)\b/;
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(pattern);
    if (match) {
      issues.push({
        line: i + 1,
        column: lines[i].indexOf(match[0]) + 1,
        severity: 'warn',
        rule: 'no-todo',
        message: `发现 ${match[1]} 注释`,
      });
    }
  }
  return issues;
}

/** 检测空 catch 块 */
function checkEmptyCatch(lines: string[]): LintIssue[] {
  const issues: LintIssue[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (/catch\s*\(/.test(lines[i]) || /catch\s*\{/.test(lines[i])) {
      // 检查下一行是否为空或只有 }
      if (i + 1 < lines.length && /^\s*\}\s*$/.test(lines[i + 1])) {
        issues.push({
          line: i + 1,
          column: 1,
          severity: 'warn',
          rule: 'no-empty-catch',
          message: '空 catch 块',
        });
      }
    }
  }
  return issues;
}

/** 检测连续空行（>2） */
function checkConsecutiveBlankLines(lines: string[]): LintIssue[] {
  const issues: LintIssue[] = [];
  let blankCount = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === '') {
      blankCount++;
      if (blankCount === 3) {
        issues.push({
          line: i + 1,
          column: 1,
          severity: 'warn',
          rule: 'no-multiple-empty-lines',
          message: '超过 2 个连续空行',
        });
      }
    } else {
      blankCount = 0;
    }
  }
  return issues;
}

/** 运行所有检查 */
function lintContent(content: string): LintIssue[] {
  const lines = content.split('\n');
  return [
    ...checkLongLines(lines),
    ...checkConsoleLogs(lines),
    ...checkTodoComments(lines),
    ...checkEmptyCatch(lines),
    ...checkConsecutiveBlankLines(lines),
  ].sort((a, b) => a.line - b.line);
}

// --- 测试 1：过长行 ---
{
  const lines = ['short', 'x'.repeat(121), 'ok'];
  const issues = checkLongLines(lines);
  test('检测过长行', issues.length === 1);
  test('过长行行号', issues[0].line === 2);
  test('过长行规则', issues[0].rule === 'max-line-length');
}

// --- 测试 2：正常行无问题 ---
{
  const issues = checkLongLines(['short line', 'another one']);
  test('正常行无问题', issues.length === 0);
}

// --- 测试 3：console.log ---
{
  const lines = ['const x = 1;', 'console.log(x);', '  console.debug("test");'];
  const issues = checkConsoleLogs(lines);
  test('检测 console.log', issues.length === 2);
  test('console 规则', issues[0].rule === 'no-console');
}

// --- 测试 4：注释中的 console ---
{
  const lines = ['// console.log(x);', '  * console.log(y);'];
  const issues = checkConsoleLogs(lines);
  test('注释中跳过', issues.length === 0);
}

// --- 测试 5：TODO 注释 ---
{
  const lines = ['// TODO: fix this', 'const x = 1; // FIXME later', 'normal line'];
  const issues = checkTodoComments(lines);
  test('检测 TODO', issues.length === 2);
  test('TODO 规则', issues[0].rule === 'no-todo');
}

// --- 测试 6：HACK/XXX ---
{
  const lines = ['// HACK: workaround', '// XXX: temporary'];
  const issues = checkTodoComments(lines);
  test('检测 HACK/XXX', issues.length === 2);
}

// --- 测试 7：空 catch ---
{
  const lines = ['try {', '  doSomething();', '} catch (e) {', '}'];
  const issues = checkEmptyCatch(lines);
  test('检测空 catch', issues.length === 1);
  test('空 catch 规则', issues[0].rule === 'no-empty-catch');
}

// --- 测试 8：非空 catch ---
{
  const lines = ['try {', '} catch (e) {', '  console.error(e);', '}'];
  const issues = checkEmptyCatch(lines);
  test('非空 catch 无问题', issues.length === 0);
}

// --- 测试 9：连续空行 ---
{
  const lines = ['a', '', '', '', 'b'];
  const issues = checkConsecutiveBlankLines(lines);
  test('检测连续空行', issues.length === 1);
  test('空行规则', issues[0].rule === 'no-multiple-empty-lines');
}

// --- 测试 10：2个空行正常 ---
{
  const lines = ['a', '', '', 'b'];
  const issues = checkConsecutiveBlankLines(lines);
  test('2空行正常', issues.length === 0);
}

// --- 测试 11：完整 lint ---
{
  const content = [
    'const x = 1;',
    'console.log(x); // TODO: remove',
    '',
    '',
    '',
    'try { doIt(); } catch (e) {',
    '}',
    'x'.repeat(150),
  ].join('\n');
  const issues = lintContent(content);
  test('完整 lint 有问题', issues.length >= 4);
}

// --- 测试 12：干净代码 ---
{
  const content = 'const x = 1;\nconst y = 2;\n';
  const issues = lintContent(content);
  test('干净代码无问题', issues.length === 0);
}

// --- 测试 13：按行排序 ---
{
  const content = 'console.log(1);\n' + 'x'.repeat(150) + '\n// TODO\n';
  const issues = lintContent(content);
  test('按行排序', issues.every((issue, i) => i === 0 || issue.line >= issues[i - 1].line));
}

console.log(`\n=== /lint 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
