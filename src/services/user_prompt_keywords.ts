/**
 * 第3层：服务层 - 用户输入关键词检测
 *
 * 对应 Claude Code 的 src/utils/userPromptKeywords.ts
 *
 * 核心职责：
 * - 检测用户输入中的负面情绪关键词
 * - 检测"继续"/"keep going" 类续行指令
 */

/**
 * 检测输入是否包含负面情绪关键词
 *
 * 用于判断用户是否对 AI 的响应感到不满，
 * 以便调整后续交互策略。
 */
export function matchesNegativeKeyword(input: string): boolean {
  const lowerInput = input.toLowerCase();

  const negativePattern =
    /\b(wtf|wth|ffs|omfg|shit(ty|tiest)?|dumbass|horrible|awful|piss(ed|ing)? off|piece of (shit|crap|junk)|what the (fuck|hell)|fucking? (broken|useless|terrible|awful|horrible)|fuck you|screw (this|you)|so frustrating|this sucks|damn it)\b/;

  return negativePattern.test(lowerInput);
}

/**
 * 检测输入是否为"继续执行"类指令
 *
 * 匹配规则：
 * - "continue" 仅在为完整输入时匹配
 * - "keep going" / "go on" 可在句子中任意位置匹配
 */
export function matchesKeepGoingKeyword(input: string): boolean {
  const lowerInput = input.toLowerCase().trim();

  // "continue" 仅匹配完整输入
  if (lowerInput === 'continue') {
    return true;
  }

  // "keep going" / "go on" 可出现在任意位置
  const keepGoingPattern = /\b(keep going|go on)\b/;
  return keepGoingPattern.test(lowerInput);
}
