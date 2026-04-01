/**
 * 测试：/profile 命令 - 会话性能分析
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 工具调用统计 */
interface ToolStat {
  name: string;
  count: number;
  totalDuration: number;
}

class ProfileAnalyzer {
  private turns: Array<{ role: string; duration: number; toolCalls: string[] }> = [];

  addTurn(role: string, duration: number, toolCalls: string[] = []): void {
    this.turns.push({ role, duration, toolCalls });
  }

  getTurnCount(): number {
    return this.turns.filter(t => t.role === 'assistant').length;
  }

  getAverageDuration(): number {
    const assistantTurns = this.turns.filter(t => t.role === 'assistant');
    if (assistantTurns.length === 0) return 0;
    const total = assistantTurns.reduce((sum, t) => sum + t.duration, 0);
    return Math.round(total / assistantTurns.length);
  }

  getToolStats(): ToolStat[] {
    const map = new Map<string, { count: number; totalDuration: number }>();
    for (const turn of this.turns) {
      for (const tool of turn.toolCalls) {
        const existing = map.get(tool) || { count: 0, totalDuration: 0 };
        existing.count++;
        map.set(tool, existing);
      }
    }
    return [...map.entries()]
      .map(([name, stat]) => ({ name, ...stat }))
      .sort((a, b) => b.count - a.count);
  }

  getSlowest(n: number = 5): Array<{ index: number; duration: number; toolCalls: string[] }> {
    return this.turns
      .filter(t => t.role === 'assistant')
      .map((t, i) => ({ index: i + 1, duration: t.duration, toolCalls: t.toolCalls }))
      .sort((a, b) => b.duration - a.duration)
      .slice(0, n);
  }

  getTotalToolCalls(): number {
    return this.turns.reduce((sum, t) => sum + t.toolCalls.length, 0);
  }
}

// --- 测试 1：空数据 ---
{
  const p = new ProfileAnalyzer();
  test('空数据轮次 = 0', p.getTurnCount() === 0);
  test('空数据平均 = 0', p.getAverageDuration() === 0);
  test('空数据工具 = 空', p.getToolStats().length === 0);
}

// --- 测试 2：添加轮次 ---
{
  const p = new ProfileAnalyzer();
  p.addTurn('user', 0);
  p.addTurn('assistant', 1000, ['Read', 'Bash']);
  p.addTurn('user', 0);
  p.addTurn('assistant', 2000, ['Read']);
  test('轮次 = 2', p.getTurnCount() === 2);
  test('平均 = 1500', p.getAverageDuration() === 1500);
}

// --- 测试 3：工具统计 ---
{
  const p = new ProfileAnalyzer();
  p.addTurn('assistant', 1000, ['Read', 'Bash']);
  p.addTurn('assistant', 2000, ['Read', 'Write']);
  p.addTurn('assistant', 500, ['Bash']);
  const stats = p.getToolStats();
  test('工具种类 = 3', stats.length === 3);
  test('Read 最多', stats[0].name === 'Read' && stats[0].count === 2);
  test('Bash 次之', stats[1].name === 'Bash' && stats[1].count === 2);
  test('总调用 = 5', p.getTotalToolCalls() === 5);
}

// --- 测试 4：最慢响应 ---
{
  const p = new ProfileAnalyzer();
  p.addTurn('assistant', 500);
  p.addTurn('assistant', 3000, ['Bash']);
  p.addTurn('assistant', 1000, ['Read']);
  p.addTurn('assistant', 5000, ['Write']);
  const slow = p.getSlowest(2);
  test('最慢2个', slow.length === 2);
  test('最慢是5000', slow[0].duration === 5000);
  test('次慢是3000', slow[1].duration === 3000);
}

// --- 测试 5：只统计 assistant ---
{
  const p = new ProfileAnalyzer();
  p.addTurn('user', 100);
  p.addTurn('assistant', 2000);
  p.addTurn('user', 50);
  test('只计 assistant', p.getTurnCount() === 1);
  test('不含 user 时间', p.getAverageDuration() === 2000);
}

console.log(`\n=== /profile 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
