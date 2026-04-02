/**
 * 第1层：基础设施层 - Tagged ID 编码器
 *
 * 对应 Claude Code 的 taggedId.ts
 *
 * 核心职责：
 * - 将 UUID 编码为 API 兼容的 Tagged ID 格式
 * - 格式：{tag}_{version}{base58(uuid_as_128bit_int)}
 * - 例：user_01PaGUP2rbg1XDh7Z9W1CEpd
 *
 * 与 api/api/common/utils/tagged_id.py 保持同步
 */

const BASE_58_CHARS =
  '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const VERSION = '01';
// ceil(128 / log2(58)) = 22
const ENCODED_LENGTH = 22;

/**
 * 将 128 位无符号整数编码为固定长度的 Base58 字符串
 */
function base58Encode(n: bigint): string {
  const base = BigInt(BASE_58_CHARS.length);
  const result = new Array<string>(ENCODED_LENGTH).fill(BASE_58_CHARS[0]!);
  let i = ENCODED_LENGTH - 1;
  let value = n;
  while (value > 0n) {
    const rem = Number(value % base);
    result[i] = BASE_58_CHARS[rem]!;
    value = value / base;
    i--;
  }
  return result.join('');
}

/**
 * 将 UUID 字符串（有无连字符均可）解析为 128 位 bigint
 */
function uuidToBigInt(uuid: string): bigint {
  const hex = uuid.replace(/-/g, '');
  if (hex.length !== 32) {
    throw new Error(`Invalid UUID hex length: ${hex.length}`);
  }
  return BigInt('0x' + hex);
}

/**
 * 将 UUID 转换为 API 格式的 Tagged ID
 *
 * @param tag 标签前缀（如 "user"、"org"）
 * @param uuid UUID 字符串（有无连字符均可）
 * @returns Tagged ID（如 "user_01PaGUP2rbg1XDh7Z9W1CEpd"）
 */
export function toTaggedId(tag: string, uuid: string): string {
  const n = uuidToBigInt(uuid);
  return `${tag}_${VERSION}${base58Encode(n)}`;
}
