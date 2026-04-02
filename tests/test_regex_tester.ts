/**
 * 正则表达式测试器测试
 * 测试正则表达式匹配、提取、替换
 *
 * 运行方式：npx tsx tests/test_regex_tester.ts
 */
import {
  RegexTester,
  type MatchResult,
} from '../src/services/regex_tester.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：基础匹配
  {
    const tester = new RegexTester(/hello/);
    const result = tester.test('hello world');
    assert('基础匹配-成功', result.matches === true);
  }

  // 测试 2：不匹配
  {
    const tester = new RegexTester(/goodbye/);
    const result = tester.test('hello world');
    assert('不匹配-失败', result.matches === false);
  }

  // 测试 3：提取所有匹配
  {
    const tester = new RegexTester(/\d+/g);
    const result = tester.test('abc 123 def 456');
    assert('提取-数量2', result.allMatches.length === 2);
    assert('提取-第一个123', result.allMatches[0] === '123');
    assert('提取-第二个456', result.allMatches[1] === '456');
  }

  // 测试 4：捕获组
  {
    const tester = new RegexTester(/(\w+)@(\w+\.\w+)/);
    const result = tester.test('email: user@example.com');
    assert('捕获组-有groups', result.groups !== undefined);
    assert('捕获组-用户名', result.groups?.[1] === 'user');
    assert('捕获组-域名', result.groups?.[2] === 'example.com');
  }

  // 测试 5：替换
  {
    const tester = new RegexTester(/\d+/g);
    const replaced = tester.replace('abc 123 def 456', 'X');
    assert('替换-结果', replaced === 'abc X def X');
  }

  // 测试 6：替换函数
  {
    const tester = new RegexTester(/\d+/g);
    const replaced = tester.replace('abc 123 def 456', (match) => `[${match}]`);
    assert('替换函数-结果', replaced === 'abc [123] def [456]');
  }

  // 测试 7：大小写不敏感
  {
    const tester = new RegexTester(/hello/i);
    const result = tester.test('HELLO world');
    assert('不敏感-匹配', result.matches === true);
  }

  // 测试 8：多行模式
  {
    const tester = new RegexTester(/^line/gm);
    const result = tester.test('line1\nline2\nline3');
    assert('多行-匹配3次', result.allMatches.length === 3);
  }

  // 测试 9：命名捕获组
  {
    const tester = new RegexTester(/(?<user>\w+)@(?<domain>\w+\.\w+)/);
    const result = tester.test('user@example.com');
    assert('命名组-有namedGroups', result.namedGroups !== undefined);
    assert('命名组-user', result.namedGroups?.user === 'user');
    assert('命名组-domain', result.namedGroups?.domain === 'example.com');
  }

  // 测试 10：split 分割
  {
    const tester = new RegexTester(/[,;]/);
    const parts = tester.split('a,b;c,d');
    assert('split-数量4', parts.length === 4);
    assert('split-第一个a', parts[0] === 'a');
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
