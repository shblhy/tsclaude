/**
 * 测试：Bash 输出处理 + Axios 错误分类
 *
 * 对应 Claude Code 的 BashTool/commentLabel.ts, BashTool/utils.ts, errors.ts
 *
 * 运行方式：npx tsx tests/test_bash_output_and_axios.ts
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

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// extractBashCommentLabel 基本注释
// ============================================================
{
  test('简单注释', extractBashCommentLabel('# Run tests\nnpm test') === 'Run tests');
  test('多 # 号', extractBashCommentLabel('## Build project\nmake') === 'Build project');
  test('# 后无空格', extractBashCommentLabel('#Deploy\nsh deploy.sh') === 'Deploy');
}

// ============================================================
// extractBashCommentLabel 非注释
// ============================================================
{
  test('无注释', extractBashCommentLabel('npm test') === undefined);
  test('shebang 排除', extractBashCommentLabel('#!/bin/bash\necho hi') === undefined);
  test('空命令', extractBashCommentLabel('') === undefined);
}

// ============================================================
// extractBashCommentLabel 单行命令
// ============================================================
{
  test('单行注释', extractBashCommentLabel('# just a comment') === 'just a comment');
  test('单行非注释', extractBashCommentLabel('echo hello') === undefined);
}

// ============================================================
// extractBashCommentLabel 空注释
// ============================================================
{
  test('空注释', extractBashCommentLabel('#\necho hi') === undefined);
  test('只有 # 号', extractBashCommentLabel('#') === undefined);
}

// ============================================================
// stripEmptyLines 基本
// ============================================================
{
  test('去头尾空行', stripEmptyLines('\n\nhello\nworld\n\n') === 'hello\nworld');
  test('无空行不变', stripEmptyLines('hello\nworld') === 'hello\nworld');
  test('保留中间空行', stripEmptyLines('\nhello\n\nworld\n') === 'hello\n\nworld');
}

// ============================================================
// stripEmptyLines 全空行
// ============================================================
{
  test('全空行返回空', stripEmptyLines('\n\n\n') === '');
  test('全空格行返回空', stripEmptyLines('  \n  \n  ') === '');
}

// ============================================================
// stripEmptyLines 保留缩进
// ============================================================
{
  test('保留缩进', stripEmptyLines('\n  hello\n    world\n') === '  hello\n    world');
}

// ============================================================
// stripEmptyLines 空字符串
// ============================================================
{
  test('空字符串', stripEmptyLines('') === '');
}

// ============================================================
// isImageOutput 匹配
// ============================================================
{
  test('PNG data URI', isImageOutput('data:image/png;base64,iVBOR...') === true);
  test('JPEG data URI', isImageOutput('data:image/jpeg;base64,/9j/4...') === true);
  test('WebP data URI', isImageOutput('data:image/webp;base64,UklGR...') === true);
  test('SVG+XML', isImageOutput('data:image/svg+xml;base64,PH...') === true);
}

// ============================================================
// isImageOutput 不匹配
// ============================================================
{
  test('纯文本', isImageOutput('hello world') === false);
  test('非图片 data URI', isImageOutput('data:text/plain;base64,abc') === false);
  test('空字符串', isImageOutput('') === false);
}

// ============================================================
// parseDataUri 有效
// ============================================================
{
  const r = parseDataUri('data:image/png;base64,iVBOR');
  test('解析 mediaType', r?.mediaType === 'image/png');
  test('解析 data', r?.data === 'iVBOR');
}

// ============================================================
// parseDataUri 带空白
// ============================================================
{
  const r = parseDataUri('  data:image/jpeg;base64,/9j/4  ');
  test('去除前后空白', r !== null);
  test('空白后 mediaType', r?.mediaType === 'image/jpeg');
}

// ============================================================
// parseDataUri 无效
// ============================================================
{
  test('非 data URI', parseDataUri('hello') === null);
  test('缺少 base64', parseDataUri('data:image/png;abc') === null);
  test('空字符串', parseDataUri('') === null);
}

// ============================================================
// classifyAxiosError 非 axios 错误
// ============================================================
{
  const r = classifyAxiosError(new Error('random'));
  test('非 axios-kind=other', r.kind === 'other');
  test('非 axios-message', r.message === 'random');
}

// ============================================================
// classifyAxiosError null/undefined
// ============================================================
{
  test('null-other', classifyAxiosError(null).kind === 'other');
  test('undefined-other', classifyAxiosError(undefined).kind === 'other');
  test('string-other', classifyAxiosError('error').kind === 'other');
}

// ============================================================
// classifyAxiosError 401
// ============================================================
{
  const err = new Error('unauthorized');
  (err as any).isAxiosError = true;
  (err as any).response = { status: 401 };
  const r = classifyAxiosError(err);
  test('401-kind=auth', r.kind === 'auth');
  test('401-status', r.status === 401);
}

// ============================================================
// classifyAxiosError 403
// ============================================================
{
  const err = new Error('forbidden');
  (err as any).isAxiosError = true;
  (err as any).response = { status: 403 };
  test('403-kind=auth', classifyAxiosError(err).kind === 'auth');
}

// ============================================================
// classifyAxiosError ECONNABORTED (timeout)
// ============================================================
{
  const err = new Error('timeout');
  (err as any).isAxiosError = true;
  (err as any).code = 'ECONNABORTED';
  test('timeout-kind', classifyAxiosError(err).kind === 'timeout');
}

// ============================================================
// classifyAxiosError ECONNREFUSED (network)
// ============================================================
{
  const err = new Error('refused');
  (err as any).isAxiosError = true;
  (err as any).code = 'ECONNREFUSED';
  test('ECONNREFUSED-kind=network', classifyAxiosError(err).kind === 'network');
}

// ============================================================
// classifyAxiosError ENOTFOUND (network)
// ============================================================
{
  const err = new Error('not found');
  (err as any).isAxiosError = true;
  (err as any).code = 'ENOTFOUND';
  test('ENOTFOUND-kind=network', classifyAxiosError(err).kind === 'network');
}

// ============================================================
// classifyAxiosError 其他 HTTP 错误
// ============================================================
{
  const err = new Error('server error');
  (err as any).isAxiosError = true;
  (err as any).response = { status: 500 };
  const r = classifyAxiosError(err);
  test('500-kind=http', r.kind === 'http');
  test('500-status', r.status === 500);
}

// ============================================================
// classifyAxiosError isAxiosError=false
// ============================================================
{
  const err = new Error('not axios');
  (err as any).isAxiosError = false;
  test('isAxiosError=false', classifyAxiosError(err).kind === 'other');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nBash Output & Axios tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
