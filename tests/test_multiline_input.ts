/**
 * 测试：多行输入模式 (<<EOF)
 *
 * 验证 heredoc 风格多行输入的解析逻辑
 */
import * as assert from 'node:assert';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 检测 heredoc 开始标记，返回终止符 */
function detectHeredoc(input: string): string | null {
  const match = input.match(/^<<(\w+)\s*$/);
  return match ? match[1] : null;
}

/** 模拟多行收集器 */
class MultilineCollector {
  private lines: string[] = [];
  private terminator: string;
  private prefix: string;

  constructor(terminator: string, prefix: string = '') {
    this.terminator = terminator;
    this.prefix = prefix;
  }

  /** 添加一行，返回 true 表示收集完成 */
  addLine(line: string): boolean {
    if (line.trim() === this.terminator) {
      return true; // 收集完成
    }
    this.lines.push(line);
    return false;
  }

  /** 获取完整文本 */
  getText(): string {
    const content = this.lines.join('\n');
    return this.prefix ? `${this.prefix}\n${content}` : content;
  }

  lineCount(): number {
    return this.lines.length;
  }
}

// --- 测试 1：检测 heredoc 标记 ---
{
  test('检测 <<EOF', detectHeredoc('<<EOF') === 'EOF');
  test('检测 <<END', detectHeredoc('<<END') === 'END');
  test('检测 <<PROMPT', detectHeredoc('<<PROMPT') === 'PROMPT');
  test('普通输入不匹配', detectHeredoc('hello world') === null);
  test('<<无标记不匹配', detectHeredoc('<<') === null);
  test('带空格的 EOF', detectHeredoc('<<EOF  ') === 'EOF');
}

// --- 测试 2：多行收集 ---
{
  const collector = new MultilineCollector('EOF');
  test('第一行未完成', !collector.addLine('第一行'));
  test('第二行未完成', !collector.addLine('第二行'));
  test('第三行未完成', !collector.addLine('第三行'));
  test('EOF 完成', collector.addLine('EOF'));
  test('行数正确', collector.lineCount() === 3);
  test('文本正确', collector.getText() === '第一行\n第二行\n第三行');
}

// --- 测试 3：带前缀 ---
{
  const collector = new MultilineCollector('END', '请解释以下代码：');
  collector.addLine('function hello() {');
  collector.addLine('  console.log("hi");');
  collector.addLine('}');
  collector.addLine('END');
  const text = collector.getText();
  test('带前缀文本', text.startsWith('请解释以下代码：'));
  test('包含代码', text.includes('function hello()'));
}

// --- 测试 4：空内容 ---
{
  const collector = new MultilineCollector('EOF');
  collector.addLine('EOF');
  test('空内容', collector.getText() === '');
  test('空行数', collector.lineCount() === 0);
}

// --- 测试 5：终止符不在行首 ---
{
  const collector = new MultilineCollector('EOF');
  collector.addLine('this is not EOF yet');
  collector.addLine('  EOF  '); // trim 后匹配
  test('终止符可有空格', collector.lineCount() === 1);
}

// --- 测试 6：自定义终止符 ---
{
  const collector = new MultilineCollector('DONE');
  collector.addLine('line 1');
  collector.addLine('line 2');
  test('DONE 未出现', !collector.addLine('still going'));
  test('DONE 出现', collector.addLine('DONE'));
  test('自定义终止符', collector.lineCount() === 3);
}

console.log(`\n=== 多行输入模式测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
