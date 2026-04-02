/**
 * 上下文窗口可视化（增强版）
 *
 * 对应 Claude Code 的 ContextVisualization 组件（纯文本版，无 React 依赖）
 *
 * 功能：
 * 1. ASCII 进度条（单段，显示整体使用率）
 * 2. 分段 ASCII 条（显示系统提示 / 历史消息 / 工具结果各占比）
 * 3. 完整可视化报告（含百分比、token 数、高使用率警告）
 */

/** 上下文段定义 */
export interface ContextSegment {
  /** 段标签（如"系统提示"、"历史消息"） */
  label: string;
  /** 该段占用的 token 数 */
  tokens: number;
  /** ASCII 填充字符（如 '█'、'▓'、'░'） */
  color: string;
}

/** 可视化选项 */
export interface VisualizationOptions {
  /** 上下文窗口总大小（token 数） */
  windowSize: number;
  /** 进度条宽度（字符数，默认 40） */
  barWidth?: number;
}

/** 高使用率警告阈值（80%） */
const HIGH_USAGE_THRESHOLD = 0.8;

/** 默认进度条宽度 */
const DEFAULT_BAR_WIDTH = 40;

/**
 * 渲染单段 ASCII 进度条
 *
 * @param ratio 填充比例（0-1）
 * @param width 进度条字符宽度
 * @returns 进度条字符串（如 "████░░░░░░"）
 */
export function renderProgressBar(ratio: number, width: number): string {
  const clamped = Math.max(0, Math.min(1, ratio));
  const filled = Math.round(clamped * width);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

/**
 * 渲染多段 ASCII 进度条（按比例分配宽度）
 *
 * @param segments 各段定义
 * @param width 进度条总宽度
 * @returns 多段进度条字符串
 */
export function renderSegmentedBar(segments: ContextSegment[], width: number): string {
  if (segments.length === 0) return '░'.repeat(width);

  const total = segments.reduce((s, seg) => s + seg.tokens, 0);
  if (total === 0) return '░'.repeat(width);

  const parts: string[] = [];
  let usedWidth = 0;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]!;
    let segWidth: number;

    if (i === segments.length - 1) {
      // 最后一段填满剩余宽度（避免舍入误差）
      segWidth = width - usedWidth;
    } else {
      segWidth = Math.round((seg.tokens / total) * width);
    }

    parts.push(seg.color.charAt(0).repeat(Math.max(0, segWidth)));
    usedWidth += segWidth;
  }

  return parts.join('');
}

/**
 * 格式化 token 数量（加千分位分隔符）
 */
function formatTokens(tokens: number): string {
  return tokens.toLocaleString('zh-CN');
}

/**
 * 生成完整的上下文窗口可视化报告
 *
 * @param segments 各段上下文（系统提示/历史消息/工具结果等）
 * @param options 可视化选项
 * @returns 多行 ASCII 可视化文本
 */
export function visualizeContextWindow(
  segments: ContextSegment[],
  options: VisualizationOptions,
): string {
  const { windowSize, barWidth = DEFAULT_BAR_WIDTH } = options;

  if (segments.length === 0) {
    return '（上下文窗口为空）';
  }

  const totalUsed = segments.reduce((s, seg) => s + seg.tokens, 0);
  const usageRatio = windowSize > 0 ? totalUsed / windowSize : 0;
  const usagePct = Math.round(usageRatio * 100);

  const lines: string[] = [];

  // 标题行
  lines.push('上下文窗口使用情况');

  // 总体进度条
  const overallBar = renderProgressBar(usageRatio, barWidth);
  lines.push(`[${overallBar}] ${usagePct}%`);
  lines.push(`总计: ${formatTokens(totalUsed)} / ${formatTokens(windowSize)} tokens`);

  // 高使用率警告
  if (usageRatio >= HIGH_USAGE_THRESHOLD) {
    lines.push(`! 警告: 上下文使用率高 (${usagePct}%)，建议执行 /compact 压缩对话`);
  }

  // 分段可视化
  if (segments.length > 1) {
    lines.push('');
    lines.push('分段占比:');
    const segBar = renderSegmentedBar(segments, barWidth);
    lines.push(`[${segBar}]`);

    // 各段详情
    for (const seg of segments) {
      const pct = totalUsed > 0 ? Math.round((seg.tokens / totalUsed) * 100) : 0;
      const label = `  ${seg.color} ${seg.label}`;
      const tokens = formatTokens(seg.tokens);
      lines.push(`${label}: ${tokens} tokens (${pct}%)`);
    }
  } else if (segments.length === 1) {
    const seg = segments[0]!;
    const pct = totalUsed > 0 ? 100 : 0;
    lines.push(`  ${seg.color} ${seg.label}: ${formatTokens(seg.tokens)} tokens (${pct}%)`);
  }

  return lines.join('\n');
}
