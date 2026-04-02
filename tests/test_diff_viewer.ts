/**
 * 内联差异查看器测试
 * 将两段文本的差异格式化为可读的行级对比输出
 *
 * 运行方式：npx tsx tests/test_diff_viewer.ts
 */
import {
  DiffViewer,
  computeLineDiff,
  type LineDiff,
  type DiffLine,
} from '../src/services/diff_viewer.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：完全相同的文本无差异
  {
    const diff = computeLineDiff('hello\nworld', 'hello\nworld');
    const changed = diff.lines.filter(l => l.type !== 'equal');
    assert('相同文本-无差异行', changed.length === 0, `changed=${changed.length}`);
    assert('相同文本-有equal行', diff.lines.filter(l => l.type === 'equal').length > 0);
  }

  // 测试 2：单行删除
  {
    const diff = computeLineDiff('line1\nline2\nline3', 'line1\nline3');
    const removed = diff.lines.filter(l => l.type === 'removed');
    assert('单行删除-有removed行', removed.length === 1, `removed=${removed.length}`);
    assert('单行删除-内容正确', removed[0].content === 'line2', `content=${removed[0].content}`);
  }

  // 测试 3：单行添加
  {
    const diff = computeLineDiff('line1\nline3', 'line1\nline2\nline3');
    const added = diff.lines.filter(l => l.type === 'added');
    assert('单行添加-有added行', added.length === 1, `added=${added.length}`);
    assert('单行添加-内容正确', added[0].content === 'line2', `content=${added[0].content}`);
  }

  // 测试 4：行修改（旧行删除 + 新行添加）
  {
    const diff = computeLineDiff('hello world', 'hello Claude');
    const hasRemoved = diff.lines.some(l => l.type === 'removed');
    const hasAdded = diff.lines.some(l => l.type === 'added');
    assert('行修改-有removed', hasRemoved);
    assert('行修改-有added', hasAdded);
  }

  // 测试 5：统计信息正确
  {
    const diff = computeLineDiff('a\nb\nc', 'a\nd\nc\ne');
    assert('统计-addedLines', diff.stats.addedLines === 2, `added=${diff.stats.addedLines}`);
    assert('统计-removedLines', diff.stats.removedLines === 1, `removed=${diff.stats.removedLines}`);
  }

  // 测试 6：DiffViewer.format() 输出格式化字符串
  {
    const viewer = new DiffViewer();
    const output = viewer.format('foo\nbar', 'foo\nbaz');
    assert('format-非空', output.length > 0, `len=${output.length}`);
    assert('format-包含删除标记', output.includes('-'), `output snippet: ${output.slice(0, 60)}`);
    assert('format-包含添加标记', output.includes('+'), `output snippet: ${output.slice(0, 60)}`);
  }

  // 测试 7：空文件与有内容文件的 diff
  {
    const diff = computeLineDiff('', 'new line');
    const added = diff.lines.filter(l => l.type === 'added');
    assert('空→有内容-全为added', added.length > 0);
  }

  // 测试 8：有内容与空文件的 diff
  {
    const diff = computeLineDiff('old line', '');
    const removed = diff.lines.filter(l => l.type === 'removed');
    assert('有内容→空-全为removed', removed.length > 0);
  }

  // 测试 9：行号记录
  {
    const diff = computeLineDiff('a\nb\nc', 'a\nx\nc');
    const addedLine = diff.lines.find(l => l.type === 'added');
    const removedLine = diff.lines.find(l => l.type === 'removed');
    assert('行号-added有newLineNo', addedLine !== undefined && addedLine.newLineNo !== undefined);
    assert('行号-removed有oldLineNo', removedLine !== undefined && removedLine.oldLineNo !== undefined);
  }

  // 测试 10：context lines（上下文行）只显示变更附近的行
  {
    const bigOld = Array.from({ length: 20 }, (_, i) => `line${i + 1}`).join('\n');
    const bigNew = bigOld.replace('line10', 'LINE10');
    const viewer = new DiffViewer({ contextLines: 2 });
    const output = viewer.format(bigOld, bigNew);
    // 格式化输出不应包含全部 20 行（应有省略）
    const lineCount = output.split('\n').length;
    assert('context-输出行数受限', lineCount < 20, `lines=${lineCount}`);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
