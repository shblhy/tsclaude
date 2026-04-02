/**
 * 测试：bash_output_utils - Bash 输出处理 + Axios 错误分类
 *
 * Cycle 67：extractBashCommentLabel、stripEmptyLines、isImageOutput、parseDataUri、classifyAxiosError
 */

import {
  extractBashCommentLabel,
  stripEmptyLines,
  isImageOutput,
  parseDataUri,
  classifyAxiosError,
} from '../src/infra/bash_output_utils.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── extractBashCommentLabel ──

console.log('extractBashCommentLabel');

{
  assertEq(extractBashCommentLabel('# List files\nls -la'), 'List files', '提取注释标签');
  assertEq(extractBashCommentLabel('## Section\necho hi'), 'Section', '多个 # 也提取');
  assertEq(extractBashCommentLabel('ls -la'), undefined, '无注释返回 undefined');
  assertEq(extractBashCommentLabel('#!/bin/bash\necho hi'), undefined, 'shebang 不提取');
  assertEq(extractBashCommentLabel('# '), undefined, '空注释返回 undefined');
  assertEq(extractBashCommentLabel('#'), undefined, '仅 # 返回 undefined');
  assertEq(extractBashCommentLabel('# Run tests'), 'Run tests', '单行命令');
}

// ── stripEmptyLines ──

console.log('stripEmptyLines');

{
  assertEq(stripEmptyLines('hello'), 'hello', '无空行不变');
  assertEq(stripEmptyLines('\n\nhello\n\n'), 'hello', '首尾空行去除');
  assertEq(stripEmptyLines('a\n\nb'), 'a\n\nb', '中间空行保留');
  assertEq(stripEmptyLines('  hello  '), '  hello  ', '行内空白保留');
  assertEq(stripEmptyLines('\n\n\n'), '', '纯空行返回空字符串');
  assertEq(stripEmptyLines(''), '', '空字符串');
  assertEq(stripEmptyLines('\na\nb\n'), 'a\nb', '首尾各一个空行');
}

// ── isImageOutput ──

console.log('isImageOutput');

{
  assertEq(isImageOutput('data:image/png;base64,abc123'), true, 'PNG data URI');
  assertEq(isImageOutput('data:image/jpeg;base64,def456'), true, 'JPEG data URI');
  assertEq(isImageOutput('data:image/svg+xml;base64,ghi'), true, 'SVG data URI');
  assertEq(isImageOutput('data:text/plain;base64,abc'), false, 'text 非图片');
  assertEq(isImageOutput('hello world'), false, '普通文本');
  assertEq(isImageOutput(''), false, '空字符串');
}

// ── parseDataUri ──

console.log('parseDataUri');

{
  const r1 = parseDataUri('data:image/png;base64,abc123');
  assert(r1 !== null, 'PNG 解析成功');
  assertEq(r1!.mediaType, 'image/png', '媒体类型');
  assertEq(r1!.data, 'abc123', 'base64 数据');

  const r2 = parseDataUri('  data:text/html;base64,xyz  ');
  assert(r2 !== null, 'trim 后解析');
  assertEq(r2!.mediaType, 'text/html', '媒体类型 text/html');

  const r3 = parseDataUri('not a data uri');
  assertEq(r3, null, '非 data URI 返回 null');

  const r4 = parseDataUri('');
  assertEq(r4, null, '空字符串返回 null');
}

// ── classifyAxiosError ──

console.log('classifyAxiosError');

{
  // auth 错误
  const auth = classifyAxiosError({
    isAxiosError: true,
    message: 'Unauthorized',
    response: { status: 401 },
  });
  assertEq(auth.kind, 'auth', '401 → auth');
  assertEq(auth.status, 401, 'status 401');

  const forbidden = classifyAxiosError({
    isAxiosError: true,
    message: 'Forbidden',
    response: { status: 403 },
  });
  assertEq(forbidden.kind, 'auth', '403 → auth');

  // timeout
  const timeout = classifyAxiosError({
    isAxiosError: true,
    message: 'timeout',
    code: 'ECONNABORTED',
  });
  assertEq(timeout.kind, 'timeout', 'ECONNABORTED → timeout');

  // network
  const refused = classifyAxiosError({
    isAxiosError: true,
    message: 'refused',
    code: 'ECONNREFUSED',
  });
  assertEq(refused.kind, 'network', 'ECONNREFUSED → network');

  const notfound = classifyAxiosError({
    isAxiosError: true,
    message: 'not found',
    code: 'ENOTFOUND',
  });
  assertEq(notfound.kind, 'network', 'ENOTFOUND → network');

  // http 通用
  const http = classifyAxiosError({
    isAxiosError: true,
    message: 'server error',
    response: { status: 500 },
  });
  assertEq(http.kind, 'http', '500 → http');
  assertEq(http.status, 500, 'status 500');

  // 非 axios 错误
  const other = classifyAxiosError(new Error('random'));
  assertEq(other.kind, 'other', '普通 Error → other');

  const nullErr = classifyAxiosError(null);
  assertEq(nullErr.kind, 'other', 'null → other');

  const strErr = classifyAxiosError('string error');
  assertEq(strErr.kind, 'other', '字符串 → other');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
