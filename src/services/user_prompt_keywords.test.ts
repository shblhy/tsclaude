/**
 * TDD: UserPromptKeywords 测试
 *
 * 覆盖：
 * - matchesNegativeKeyword 负面词汇检测（wtf/shit/horrible 等）
 * - matchesNegativeKeyword 大小写不敏感
 * - matchesNegativeKeyword 正常文本不触发
 * - matchesKeepGoingKeyword "continue" 完整输入匹配
 * - matchesKeepGoingKeyword "continue" 出现在句子中不匹配
 * - matchesKeepGoingKeyword "keep going" 匹配
 * - matchesKeepGoingKeyword "go on" 匹配
 * - matchesKeepGoingKeyword 正常文本不触发
 */
import { describe, it, expect } from 'vitest';
import { matchesNegativeKeyword, matchesKeepGoingKeyword } from './user_prompt_keywords';

describe('matchesNegativeKeyword', () => {
  it('detects wtf', () => {
    expect(matchesNegativeKeyword('wtf is this')).toBe(true);
  });

  it('detects shit', () => {
    expect(matchesNegativeKeyword('this is shit')).toBe(true);
  });

  it('detects horrible', () => {
    expect(matchesNegativeKeyword('this is horrible')).toBe(true);
  });

  it('detects awful', () => {
    expect(matchesNegativeKeyword('the output is awful')).toBe(true);
  });

  it('detects "this sucks"', () => {
    expect(matchesNegativeKeyword('this sucks')).toBe(true);
  });

  it('detects ffs', () => {
    expect(matchesNegativeKeyword('ffs stop doing that')).toBe(true);
  });

  it('case insensitive - WTF uppercase', () => {
    expect(matchesNegativeKeyword('WTF happened')).toBe(true);
  });

  it('case insensitive - HORRIBLE uppercase', () => {
    expect(matchesNegativeKeyword('HORRIBLE output')).toBe(true);
  });

  it('normal text returns false', () => {
    expect(matchesNegativeKeyword('please help me with this task')).toBe(false);
  });

  it('empty string returns false', () => {
    expect(matchesNegativeKeyword('')).toBe(false);
  });

  it('praise text returns false', () => {
    expect(matchesNegativeKeyword('great job, thank you!')).toBe(false);
  });
});

describe('matchesKeepGoingKeyword', () => {
  it('"continue" as complete input matches', () => {
    expect(matchesKeepGoingKeyword('continue')).toBe(true);
  });

  it('"continue" with whitespace matches', () => {
    expect(matchesKeepGoingKeyword('  continue  ')).toBe(true);
  });

  it('"continue" as part of sentence does not match', () => {
    expect(matchesKeepGoingKeyword('please continue with the task')).toBe(false);
  });

  it('"CONTINUE" uppercase matches', () => {
    expect(matchesKeepGoingKeyword('CONTINUE')).toBe(true);
  });

  it('"keep going" anywhere in input matches', () => {
    expect(matchesKeepGoingKeyword('yes please keep going')).toBe(true);
  });

  it('"keep going" alone matches', () => {
    expect(matchesKeepGoingKeyword('keep going')).toBe(true);
  });

  it('"go on" matches', () => {
    expect(matchesKeepGoingKeyword('go on')).toBe(true);
  });

  it('"go on" in sentence matches', () => {
    expect(matchesKeepGoingKeyword('please go on with the next step')).toBe(true);
  });

  it('normal request returns false', () => {
    expect(matchesKeepGoingKeyword('please fix the bug')).toBe(false);
  });

  it('empty string returns false', () => {
    expect(matchesKeepGoingKeyword('')).toBe(false);
  });
});
