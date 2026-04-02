/**
 * 测试：错误工具集（Error Utils）
 *
 * 对应 Claude Code 的 errors.ts（自包含部分）
 * 通用错误处理、类型提取、堆栈截断
 *
 * 运行方式：npx tsx tests/test_error_utils.ts
 */
import {
  AbortError,
  isAbortError,
  toError,
  errorMessage,
  getErrnoCode,
  isENOENT,
  getErrnoPath,
  shortErrorStack,
  isFsInaccessible,
  hasExactErrorMessage,
} from '../src/infra/error_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// AbortError
// ============================================================
{
  const e = new AbortError('test');
  test('AbortError instanceof Error', e instanceof Error);
  test('AbortError instanceof AbortError', e instanceof AbortError);
  test('AbortError name', e.name === 'AbortError');
  test('AbortError message', e.message === 'test');
}

{
  const e = new AbortError();
  test('AbortError 无参数', e.message === '' || e.message === undefined);
}

// ============================================================
// isAbortError
// ============================================================
{
  test('isAbortError AbortError', isAbortError(new AbortError('x')));
  test('isAbortError DOMException name', isAbortError(Object.assign(new Error('x'), { name: 'AbortError' })));
  test('isAbortError 普通 Error', !isAbortError(new Error('x')));
  test('isAbortError null', !isAbortError(null));
  test('isAbortError undefined', !isAbortError(undefined));
  test('isAbortError 字符串', !isAbortError('AbortError'));
}

// ============================================================
// toError
// ============================================================
{
  const orig = new Error('original');
  test('toError Error 原样返回', toError(orig) === orig);
  test('toError 字符串', toError('hello').message === 'hello');
  test('toError number', toError(42).message === '42');
  test('toError null', toError(null).message === 'null');
  test('toError undefined', toError(undefined).message === 'undefined');
  test('toError object', toError({}).message === '[object Object]');
}

// ============================================================
// errorMessage
// ============================================================
{
  test('errorMessage Error', errorMessage(new Error('msg')) === 'msg');
  test('errorMessage 字符串', errorMessage('hello') === 'hello');
  test('errorMessage number', errorMessage(42) === '42');
  test('errorMessage null', errorMessage(null) === 'null');
}

// ============================================================
// getErrnoCode
// ============================================================
{
  test('getErrnoCode ENOENT', getErrnoCode({ code: 'ENOENT' }) === 'ENOENT');
  test('getErrnoCode EACCES', getErrnoCode({ code: 'EACCES' }) === 'EACCES');
  test('getErrnoCode 无 code', getErrnoCode({}) === undefined);
  test('getErrnoCode number code', getErrnoCode({ code: 42 }) === undefined);
  test('getErrnoCode null', getErrnoCode(null) === undefined);
  test('getErrnoCode string', getErrnoCode('error') === undefined);

  const err = Object.assign(new Error('fail'), { code: 'EPERM' });
  test('getErrnoCode Error + code', getErrnoCode(err) === 'EPERM');
}

// ============================================================
// isENOENT
// ============================================================
{
  test('isENOENT true', isENOENT({ code: 'ENOENT' }));
  test('isENOENT false', !isENOENT({ code: 'EACCES' }));
  test('isENOENT 无 code', !isENOENT({}));
}

// ============================================================
// getErrnoPath
// ============================================================
{
  test('getErrnoPath 有 path', getErrnoPath({ path: '/tmp/foo' }) === '/tmp/foo');
  test('getErrnoPath 无 path', getErrnoPath({}) === undefined);
  test('getErrnoPath number path', getErrnoPath({ path: 42 }) === undefined);
  test('getErrnoPath null', getErrnoPath(null) === undefined);
}

// ============================================================
// hasExactErrorMessage
// ============================================================
{
  test('hasExactErrorMessage 匹配', hasExactErrorMessage(new Error('hello'), 'hello'));
  test('hasExactErrorMessage 不匹配', !hasExactErrorMessage(new Error('hello'), 'world'));
  test('hasExactErrorMessage 非 Error', !hasExactErrorMessage('hello', 'hello'));
  test('hasExactErrorMessage null', !hasExactErrorMessage(null, 'hello'));
}

// ============================================================
// shortErrorStack
// ============================================================
{
  // 非 Error
  test('shortErrorStack 非 Error', shortErrorStack('just a string') === 'just a string');
  test('shortErrorStack number', shortErrorStack(42) === '42');

  // Error 无 stack
  const noStack = new Error('no stack');
  noStack.stack = undefined;
  test('shortErrorStack 无 stack', shortErrorStack(noStack) === 'no stack');

  // Error 有 stack，少于 maxFrames
  const fewFrames = new Error('few');
  fewFrames.stack = 'Error: few\n    at fn1 (file:1)\n    at fn2 (file:2)';
  test('shortErrorStack 少帧', shortErrorStack(fewFrames) === fewFrames.stack);

  // Error 有 stack，多于 maxFrames
  const manyFrames = new Error('many');
  manyFrames.stack = [
    'Error: many',
    '    at fn1 (f:1)',
    '    at fn2 (f:2)',
    '    at fn3 (f:3)',
    '    at fn4 (f:4)',
    '    at fn5 (f:5)',
    '    at fn6 (f:6)',
    '    at fn7 (f:7)',
  ].join('\n');
  const truncated = shortErrorStack(manyFrames, 3);
  const truncatedLines = truncated.split('\n');
  test('shortErrorStack 截断帧数', truncatedLines.length === 4); // header + 3 frames
  test('shortErrorStack 截断保留 header', truncatedLines[0] === 'Error: many');
}

// ============================================================
// isFsInaccessible
// ============================================================
{
  test('isFsInaccessible ENOENT', isFsInaccessible({ code: 'ENOENT' }));
  test('isFsInaccessible EACCES', isFsInaccessible({ code: 'EACCES' }));
  test('isFsInaccessible EPERM', isFsInaccessible({ code: 'EPERM' }));
  test('isFsInaccessible ENOTDIR', isFsInaccessible({ code: 'ENOTDIR' }));
  test('isFsInaccessible ELOOP', isFsInaccessible({ code: 'ELOOP' }));
  test('isFsInaccessible EEXIST', !isFsInaccessible({ code: 'EEXIST' }));
  test('isFsInaccessible 无 code', !isFsInaccessible({}));
  test('isFsInaccessible null', !isFsInaccessible(null));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nError utils tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
