/**
 * Run-Length Encoding (RLE)
 * - rleEncode: 将连续重复字符压缩为 "次数+字符" 形式
 * - rleDecode: 还原RLE编码的字符串
 */

export function rleEncode(s: string): string {
  if (s.length === 0) return "";
  let result = "";
  let i = 0;
  while (i < s.length) {
    let count = 1;
    while (i + count < s.length && s[i + count] === s[i]) count++;
    result += count > 1 ? `${count}${s[i]}` : s[i];
    i += count;
  }
  return result;
}

export function rleDecode(s: string): string {
  let result = "";
  let i = 0;
  while (i < s.length) {
    let numStr = "";
    while (i < s.length && s[i] >= "0" && s[i] <= "9") {
      numStr += s[i++];
    }
    if (i < s.length) {
      const count = numStr.length > 0 ? parseInt(numStr) : 1;
      result += s[i].repeat(count);
      i++;
    }
  }
  return result;
}
