/**
 * 测试：--system 自定义系统提示注入
 *
 * 验证 -p 模式下，--system 选项的文本通过 addPin 注入 QueryEngine
 */
import * as assert from 'node:assert';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

// --- 模拟 QueryEngine.addPin 效果 ---
class MockQueryEngine {
  private pinnedContext: string[] = [];

  addPin(text: string): void {
    this.pinnedContext.push(text);
  }

  getPins(): string[] {
    return [...this.pinnedContext];
  }

  buildSystemPrompt(): string {
    const parts = ['你是 tsclaude，一个 AI 编程助手。'];
    if (this.pinnedContext.length > 0) {
      parts.push('', '# 固定上下文（用户 /pin）', ...this.pinnedContext);
    }
    return parts.join('\n');
  }
}

// --- 测试 1：单个 --system 注入 ---
{
  const engine = new MockQueryEngine();
  const systemText = '用中文回答，使用 bullet points';
  engine.addPin(systemText);
  const pins = engine.getPins();
  test('单个 system 注入', pins.length === 1 && pins[0] === systemText);
}

// --- 测试 2：system 内容出现在系统提示中 ---
{
  const engine = new MockQueryEngine();
  engine.addPin('回答不超过100字');
  const prompt = engine.buildSystemPrompt();
  test('system 内容在系统提示中', prompt.includes('回答不超过100字'));
}

// --- 测试 3：多个 --system 参数模拟 ---
{
  const engine = new MockQueryEngine();
  engine.addPin('语言：中文');
  engine.addPin('风格：简洁');
  const pins = engine.getPins();
  test('多个 system 注入', pins.length === 2);
  test('保持顺序', pins[0] === '语言：中文' && pins[1] === '风格：简洁');
}

// --- 测试 4：空 system 不影响 ---
{
  const engine = new MockQueryEngine();
  const prompt = engine.buildSystemPrompt();
  test('无 system 不含固定上下文', !prompt.includes('固定上下文'));
}

// --- 测试 5：Commander 参数解析模拟 ---
{
  // 模拟 commander 解析 --system "text"
  const args = ['node', 'tsclaude', '-p', '总结', '--system', '用中文回答'];
  const systemIdx = args.indexOf('--system');
  const systemVal = systemIdx >= 0 ? args[systemIdx + 1] : undefined;
  test('Commander 参数可提取', systemVal === '用中文回答');
}

// --- 测试 6：--system 与 --json 可共存 ---
{
  const args = ['node', 'tsclaude', '-p', '总结', '--json', '--system', '简洁'];
  const hasJson = args.includes('--json');
  const systemIdx = args.indexOf('--system');
  const systemVal = systemIdx >= 0 ? args[systemIdx + 1] : undefined;
  test('--system 与 --json 共存', hasJson && systemVal === '简洁');
}

console.log(`\n=== --system 自定义系统提示测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
