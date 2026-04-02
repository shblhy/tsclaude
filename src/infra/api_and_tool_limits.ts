/**
 * 第1层：基础设施层 - API 限制和工具结果大小限制
 *
 * 对应 Claude Code 的 constants/apiLimits.ts + constants/toolLimits.ts
 *
 * 核心职责：
 * - 图片 base64 大小限制和分辨率限制
 * - PDF 大小/页数限制和提取阈值
 * - 每请求媒体数量限制
 * - 工具结果大小限制（字符/token/字节）
 * - 每消息工具结果总预算
 *
 * 依赖免费，保持文件独立以防止循环引入
 * 最后验证：2025-12-22
 */

// =============================================================================
// 图片限制
// =============================================================================

/** API 强制的 base64 编码图片最大大小（5MB） */
export const API_IMAGE_MAX_BASE64_SIZE = 5 * 1024 * 1024;

/**
 * 编码后不超过 base64 限制的原始图片目标大小
 * base64 编码增加 4/3 的大小：raw * 4/3 = base64 → raw = base64 * 3/4
 */
export const IMAGE_TARGET_RAW_SIZE = (API_IMAGE_MAX_BASE64_SIZE * 3) / 4;

/** 客户端图片最大宽度（px） */
export const IMAGE_MAX_WIDTH = 2000;

/** 客户端图片最大高度（px） */
export const IMAGE_MAX_HEIGHT = 2000;

// =============================================================================
// PDF 限制
// =============================================================================

/**
 * 在 API 请求大小限制内的最大 PDF 原始文件大小
 * API 有 32MB 总请求大小限制，20MB raw → ~27MB base64
 */
export const PDF_TARGET_RAW_SIZE = 20 * 1024 * 1024;

/** API 接受的最大 PDF 页数 */
export const API_PDF_MAX_PAGES = 100;

/**
 * 超过此大小的 PDF 将提取为页面图片
 * 而非直接作为 base64 文档块发送
 */
export const PDF_EXTRACT_SIZE_THRESHOLD = 3 * 1024 * 1024;

/** PDF 提取路径的最大文件大小（超过则拒绝） */
export const PDF_MAX_EXTRACT_SIZE = 100 * 1024 * 1024;

/** Read 工具单次调用使用 pages 参数时的最大页数 */
export const PDF_MAX_PAGES_PER_READ = 20;

/** @ 提及时内联 PDF 的页数阈值（超过则转为引用） */
export const PDF_AT_MENTION_INLINE_THRESHOLD = 10;

// =============================================================================
// 媒体限制
// =============================================================================

/**
 * 每个 API 请求允许的最大媒体项数（图片 + PDF）
 * 超过此限制 API 会返回混淆的错误，客户端应提前验证
 */
export const API_MAX_MEDIA_PER_REQUEST = 100;

// =============================================================================
// 工具结果限制
// =============================================================================

/**
 * 工具结果持久化前的默认最大字符数
 * 超过时结果保存到文件，模型收到预览和文件路径
 */
export const DEFAULT_MAX_RESULT_SIZE_CHARS = 50_000;

/**
 * 工具结果的最大 token 数
 * 约 400KB 文本（假设每 token ~4 字节）
 */
export const MAX_TOOL_RESULT_TOKENS = 100_000;

/** 从字节大小估算 token 数的系数（保守估计） */
export const BYTES_PER_TOKEN = 4;

/** 工具结果最大字节数（从 token 限制推导） */
export const MAX_TOOL_RESULT_BYTES = MAX_TOOL_RESULT_TOKENS * BYTES_PER_TOKEN;

/**
 * 单个用户消息中 tool_result 块的默认最大聚合字符数
 * 防止 N 个并行工具各自达到单工具上限后总量过大
 * 消息独立评估，不跨轮次累加
 */
export const MAX_TOOL_RESULTS_PER_MESSAGE_CHARS = 200_000;

/** 紧凑视图中工具摘要字符串的最大长度 */
export const TOOL_SUMMARY_MAX_LENGTH = 50;
