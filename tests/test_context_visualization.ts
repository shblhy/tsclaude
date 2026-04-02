/**
 * ContextVisualization 增强版测试
 * 测试上下文窗口可视化（ASCII 图表、占比分析）
 *
 * 运行方式：npx tsx tests/test_context_visualization.ts
 */
import {
  visualizeContextWindow,
  renderProgressBar,
  renderSegmentedBar,
  type ContextSegment,
  type VisualizationOptions,
} from '../src/services/context_visualization.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 测试 1：renderProgressBar 正确渲染进度条
{
  const bar = renderProgressBar(0.5, 20);
  assert('进度条-长度正确', bar.length === 20, `长度: ${bar.length}, bar: ${bar}`);
  const filled = (bar.match(/█/g) || []).length;
  assert('进度条-填充量约50%', filled === 10, `filled: ${filled}`);
}

// 测试 2：renderProgressBar 0% 全空
{
  const bar = renderProgressBar(0, 10);
  assert('进度条-0%全空', !bar.includes('█'), `bar: ${bar}`);
}

// 测试 3：renderProgressBar 100% 全满
{
  const bar = renderProgressBar(1, 10);
  assert('进度条-100%全满', !bar.includes('░'), `bar: ${bar}`);
}

// 测试 4：renderSegmentedBar 按比例渲染多段
{
  const segments: ContextSegment[] = [
    { label: '系统提示', tokens: 1000, color: '█' },
    { label: '历史消息', tokens: 3000, color: '▓' },
    { label: '工具结果', tokens: 1000, color: '░' },
  ];
  const bar = renderSegmentedBar(segments, 20);
  assert('分段条-长度正确', bar.length === 20, `长度: ${bar.length}`);
  // 1000:3000:1000 → 1:3:1 比例 → 4:12:4
  const sys = (bar.match(/█/g) || []).length;
  const hist = (bar.match(/▓/g) || []).length;
  assert('分段条-系统提示比例正确', sys === 4, `sys=${sys}`);
  assert('分段条-历史消息比例正确', hist === 12, `hist=${hist}`);
}

// 测试 5：visualizeContextWindow 返回完整报告字符串
{
  const segments: ContextSegment[] = [
    { label: '系统提示', tokens: 2000, color: '█' },
    { label: '历史消息', tokens: 5000, color: '▓' },
    { label: '工具结果', tokens: 1000, color: '░' },
  ];
  const text = visualizeContextWindow(segments, { windowSize: 200000 });
  assert('可视化-返回字符串', typeof text === 'string' && text.length > 0, text.slice(0, 50));
  assert('可视化-包含总token', text.includes('8000') || text.includes('8,000'), text.slice(0, 200));
}

// 测试 6：visualizeContextWindow 包含各段标签
{
  const segments: ContextSegment[] = [
    { label: '系统提示', tokens: 1000, color: '█' },
    { label: '历史消息', tokens: 2000, color: '▓' },
  ];
  const text = visualizeContextWindow(segments, { windowSize: 50000 });
  assert('可视化-包含系统提示标签', text.includes('系统提示'), text.slice(0, 200));
  assert('可视化-包含历史消息标签', text.includes('历史消息'), text.slice(0, 200));
}

// 测试 7：使用率超过 80% 显示警告
{
  const segments: ContextSegment[] = [
    { label: '历史消息', tokens: 170000, color: '▓' },
  ];
  const text = visualizeContextWindow(segments, { windowSize: 200000 });
  assert('高使用率-有警告', text.includes('警告') || text.includes('高') || text.includes('!'), text.slice(0, 300));
}

// 测试 8：使用率正常时无警告
{
  const segments: ContextSegment[] = [
    { label: '历史消息', tokens: 5000, color: '▓' },
  ];
  const text = visualizeContextWindow(segments, { windowSize: 200000 });
  assert('低使用率-无警告', !text.includes('警告'), text.slice(0, 200));
}

// 测试 9：空 segments 返回空状态提示
{
  const text = visualizeContextWindow([], { windowSize: 200000 });
  assert('空segments-返回提示', text.length > 0, '不应为空字符串');
}

// 测试 10：自定义 barWidth 选项
{
  const segments: ContextSegment[] = [
    { label: 'Test', tokens: 1000, color: '█' },
  ];
  const text = visualizeContextWindow(segments, { windowSize: 10000, barWidth: 30 });
  assert('自定义barWidth-有效', text.length > 0, text.slice(0, 100));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
