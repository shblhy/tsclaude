/**
 * 测试：user_prompt_keywords - 用户输入关键词检测
 *
 * Cycle 84：负面情绪检测、继续指令检测、边界情况
 */

import {
  matchesNegativeKeyword,
  matchesKeepGoingKeyword,
} from '../src/services/user_prompt_keywords.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 负面情绪 ──

console.log('负面情绪匹配');

{
  assertEq(matchesNegativeKeyword('wtf is this'), true, 'wtf');
  assertEq(matchesNegativeKeyword('this is shitty'), true, 'shitty');
  assertEq(matchesNegativeKeyword('so frustrating'), true, 'frustrating');
  assertEq(matchesNegativeKeyword('this sucks'), true, 'sucks');
  assertEq(matchesNegativeKeyword('damn it'), true, 'damn it');
  assertEq(matchesNegativeKeyword('fuck you'), true, 'fuck you');
  assertEq(matchesNegativeKeyword('piece of crap'), true, 'piece of crap');
  assertEq(matchesNegativeKeyword('what the hell'), true, 'what the hell');
}

console.log('非负面输入');

{
  assertEq(matchesNegativeKeyword('hello world'), false, '普通问候');
  assertEq(matchesNegativeKeyword('please help me'), false, '正常请求');
  assertEq(matchesNegativeKeyword('thanks'), false, '感谢');
  assertEq(matchesNegativeKeyword(''), false, '空字符串');
  assertEq(matchesNegativeKeyword('great work!'), false, '正面反馈');
}

console.log('大小写不敏感');

{
  assertEq(matchesNegativeKeyword('WTF'), true, '大写 WTF');
  assertEq(matchesNegativeKeyword('This Sucks'), true, '混合大小写');
}

// ── 继续指令 ──

console.log('继续指令匹配');

{
  assertEq(matchesKeepGoingKeyword('continue'), true, '精确 continue');
  assertEq(matchesKeepGoingKeyword('keep going'), true, 'keep going');
  assertEq(matchesKeepGoingKeyword('please keep going'), true, '句子中 keep going');
  assertEq(matchesKeepGoingKeyword('go on'), true, 'go on');
  assertEq(matchesKeepGoingKeyword('please go on with the task'), true, '句子中 go on');
}

console.log('非继续指令');

{
  assertEq(matchesKeepGoingKeyword('continue doing this'), false, 'continue 不是完整输入');
  assertEq(matchesKeepGoingKeyword('hello'), false, '普通输入');
  assertEq(matchesKeepGoingKeyword(''), false, '空字符串');
  assertEq(matchesKeepGoingKeyword('stop'), false, 'stop');
}

console.log('大小写和空白');

{
  assertEq(matchesKeepGoingKeyword('Continue'), true, '大写 Continue');
  assertEq(matchesKeepGoingKeyword('  continue  '), true, '带空白 continue');
  assertEq(matchesKeepGoingKeyword('KEEP GOING'), true, '大写 KEEP GOING');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
