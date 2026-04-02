/**
 * 智能对话压缩
 *
 * 对应 Claude Code 的上下文压缩机制
 * 从对话历史中提取关键上下文，生成结构化摘要
 * 保留：讨论主题、修改的文件、关键决策、最后几轮对话
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

export interface CompactSummary {
  /** 压缩后的消息列表 */
  messages: MessageParam[];
  /** 文本摘要 */
  summary: string;
}

/** 保留的最近对话轮数 */
const KEEP_RECENT_TURNS = 3;

/** 从消息中提取文本内容 */
function getText(content: MessageParam['content']): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.map((b: any) => {
    if (b.type === 'text') return b.text || '';
    if (b.type === 'tool_result') return b.content || '';
    return '';
  }).join('\n');
}

/**
 * 提取讨论的主要主题
 */
export function extractTopics(messages: MessageParam[]): string[] {
  const topics = new Set<string>();

  for (const msg of messages) {
    if (msg.role !== 'user') continue;
    const text = getText(msg.content);
    if (!text || text.length < 5) continue;

    // 提取第一句作为主题（取前 80 字符）
    const firstSentence = text.split(/[。\n.!?！？]/)[0]?.trim();
    if (firstSentence && firstSentence.length >= 5) {
      topics.add(firstSentence.slice(0, 80));
    }
  }

  return [...topics].slice(0, 5); // 最多 5 个主题
}

/**
 * 从对话中提取被修改过的文件路径
 */
export function extractModifiedFiles(messages: MessageParam[]): string[] {
  const files = new Set<string>();
  const filePattern = /(?:修改|创建|更新|编辑|写入|删除|moved?|created?|modified?|updated?|edited?|wrote?)\s+([^\s,，。]+\.(?:ts|js|tsx|jsx|py|go|rs|json|yaml|yml|md|txt|toml|cfg|ini|html|css|sh|sql|xml))/gi;
  const pathPattern = /(?:(?:src|lib|test|tests|app|pkg|cmd|internal|config|scripts?)\/[^\s,，。)]+\.\w+|(?:package|tsconfig|webpack|vite|rollup|jest|babel|eslint|prettier)\.(?:json|js|ts|cjs|mjs|config\.\w+))/g;

  for (const msg of messages) {
    const text = getText(msg.content);
    if (!text) continue;

    let match;
    filePattern.lastIndex = 0;
    while ((match = filePattern.exec(text)) !== null) {
      files.add(match[1]);
    }
    while ((match = pathPattern.exec(text)) !== null) {
      files.add(match[0]);
    }
  }

  return [...files].slice(0, 10); // 最多 10 个文件
}

/**
 * 智能压缩对话历史
 *
 * 策略：
 * 1. 提取讨论主题和修改的文件
 * 2. 生成结构化摘要
 * 3. 保留最近 N 轮对话原文
 */
export function smartCompact(messages: MessageParam[]): CompactSummary {
  if (messages.length === 0) {
    return {
      messages: [],
      summary: '（空对话）',
    };
  }

  // 提取上下文信息
  const topics = extractTopics(messages);
  const files = extractModifiedFiles(messages);

  // 提取最后一条助手回复的要点
  let lastAssistantSummary = '';
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'assistant') {
      const text = getText(messages[i].content);
      if (text) {
        lastAssistantSummary = text.slice(0, 300);
        break;
      }
    }
  }

  // 构建摘要
  const summaryParts: string[] = ['[对话已压缩]'];

  if (topics.length > 0) {
    summaryParts.push(`讨论主题: ${topics.join('; ')}`);
  }

  if (files.length > 0) {
    summaryParts.push(`涉及文件: ${files.join(', ')}`);
  }

  summaryParts.push(`原始消息数: ${messages.length}`);

  if (lastAssistantSummary) {
    summaryParts.push(`最后助手要点: ${lastAssistantSummary}`);
  }

  const summary = summaryParts.join('\n');

  // 保留最近几轮对话
  const recentMessages: MessageParam[] = [];
  let turnsKept = 0;

  for (let i = messages.length - 1; i >= 0 && turnsKept < KEEP_RECENT_TURNS; i--) {
    recentMessages.unshift(messages[i]);
    if (messages[i].role === 'user' && typeof messages[i].content === 'string') {
      turnsKept++;
    }
  }

  // 构建压缩后的消息：摘要 + 最近对话
  const compacted: MessageParam[] = [
    { role: 'user', content: summary },
    { role: 'assistant', content: '好的，我已了解之前的上下文，包括讨论的主题和涉及的文件。请继续。' },
    ...recentMessages,
  ];

  // 确保消息交替（user/assistant）
  const normalized = normalizeMessageRoles(compacted);

  return {
    messages: normalized,
    summary,
  };
}

/** 确保消息角色交替正确 */
function normalizeMessageRoles(messages: MessageParam[]): MessageParam[] {
  if (messages.length === 0) return [];

  const result: MessageParam[] = [messages[0]];
  for (let i = 1; i < messages.length; i++) {
    const prev = result[result.length - 1];
    const curr = messages[i];

    // 如果角色相同，合并内容
    if (prev.role === curr.role) {
      const prevText = getText(prev.content);
      const currText = getText(curr.content);
      result[result.length - 1] = {
        role: prev.role,
        content: prevText + '\n\n' + currText,
      };
    } else {
      result.push(curr);
    }
  }

  return result;
}
