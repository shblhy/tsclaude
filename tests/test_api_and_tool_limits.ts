/**
 * 测试：API 限制和工具结果大小限制常量
 *
 * 对应 Claude Code 的 constants/apiLimits.ts + constants/toolLimits.ts
 *
 * 运行方式：npx tsx tests/test_api_and_tool_limits.ts
 */
import {
  // 图片限制
  API_IMAGE_MAX_BASE64_SIZE,
  IMAGE_TARGET_RAW_SIZE,
  IMAGE_MAX_WIDTH,
  IMAGE_MAX_HEIGHT,
  // PDF 限制
  PDF_TARGET_RAW_SIZE,
  API_PDF_MAX_PAGES,
  PDF_EXTRACT_SIZE_THRESHOLD,
  PDF_MAX_EXTRACT_SIZE,
  PDF_MAX_PAGES_PER_READ,
  PDF_AT_MENTION_INLINE_THRESHOLD,
  // 媒体限制
  API_MAX_MEDIA_PER_REQUEST,
  // 工具结果限制
  DEFAULT_MAX_RESULT_SIZE_CHARS,
  MAX_TOOL_RESULT_TOKENS,
  BYTES_PER_TOKEN,
  MAX_TOOL_RESULT_BYTES,
  MAX_TOOL_RESULTS_PER_MESSAGE_CHARS,
  TOOL_SUMMARY_MAX_LENGTH,
} from '../src/infra/api_and_tool_limits.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// 图片限制
// ============================================================
{
  test('base64 上限 5MB', API_IMAGE_MAX_BASE64_SIZE === 5 * 1024 * 1024);
  test('raw 上限 = base64 * 3/4', IMAGE_TARGET_RAW_SIZE === (API_IMAGE_MAX_BASE64_SIZE * 3) / 4);
  test('最大宽度 2000', IMAGE_MAX_WIDTH === 2000);
  test('最大高度 2000', IMAGE_MAX_HEIGHT === 2000);
}

// ============================================================
// PDF 限制
// ============================================================
{
  test('PDF raw 上限 20MB', PDF_TARGET_RAW_SIZE === 20 * 1024 * 1024);
  test('PDF 最大页数 100', API_PDF_MAX_PAGES === 100);
  test('PDF 提取阈值 3MB', PDF_EXTRACT_SIZE_THRESHOLD === 3 * 1024 * 1024);
  test('PDF 最大提取 100MB', PDF_MAX_EXTRACT_SIZE === 100 * 1024 * 1024);
  test('PDF 单次读取最大 20 页', PDF_MAX_PAGES_PER_READ === 20);
  test('PDF 内联阈值 10 页', PDF_AT_MENTION_INLINE_THRESHOLD === 10);
}

// ============================================================
// 媒体限制
// ============================================================
{
  test('每请求最大媒体 100', API_MAX_MEDIA_PER_REQUEST === 100);
}

// ============================================================
// 工具结果限制
// ============================================================
{
  test('默认最大结果 50000 字符', DEFAULT_MAX_RESULT_SIZE_CHARS === 50_000);
  test('最大结果 token 100000', MAX_TOOL_RESULT_TOKENS === 100_000);
  test('每 token 4 字节', BYTES_PER_TOKEN === 4);
  test('最大结果字节 = token * bytes', MAX_TOOL_RESULT_BYTES === MAX_TOOL_RESULT_TOKENS * BYTES_PER_TOKEN);
  test('每消息最大结果 200000 字符', MAX_TOOL_RESULTS_PER_MESSAGE_CHARS === 200_000);
  test('摘要最大长度 50', TOOL_SUMMARY_MAX_LENGTH === 50);
}

// ============================================================
// 数值关系合理性
// ============================================================
{
  test('raw < base64', IMAGE_TARGET_RAW_SIZE < API_IMAGE_MAX_BASE64_SIZE);
  test('PDF 提取阈值 < raw 上限', PDF_EXTRACT_SIZE_THRESHOLD < PDF_TARGET_RAW_SIZE);
  test('PDF 最大提取 > raw 上限', PDF_MAX_EXTRACT_SIZE > PDF_TARGET_RAW_SIZE);
  test('每消息 > 单工具', MAX_TOOL_RESULTS_PER_MESSAGE_CHARS > DEFAULT_MAX_RESULT_SIZE_CHARS);
  test('结果字节 = 400KB', MAX_TOOL_RESULT_BYTES === 400_000);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nAPI & Tool Limits tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
