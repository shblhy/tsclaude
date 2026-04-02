/**
 * 第1层：基础设施层 - 数学工具集
 *
 * 常用数学函数：
 * - clamp: 限制值在范围内
 * - range: 生成数字序列
 * - sum: 求和
 * - average: 平均值
 * - randomInt: 随机整数
 * - randomFloat: 随机浮点数
 */

/** 限制值在 [min, max] 范围内 */
export function clamp(value: number, min?: number, max?: number): number {
  if (min !== undefined && value < min) return min;
  if (max !== undefined && value > max) return max;
  return value;
}

/** 生成数字序列 [start, end) */
export function range(start: number, end?: number, step = 1): number[] {
  if (end === undefined) {
    end = start;
    start = 0;
  }
  const result: number[] = [];
  for (let i = start; i < end; i += step) {
    result.push(i);
  }
  return result;
}

/** 数组求和 */
export function sum(arr: number[]): number {
  return arr.reduce((acc, val) => acc + val, 0);
}

/** 数组平均值 */
export function average(arr: number[]): number {
  return arr.length === 0 ? NaN : sum(arr) / arr.length;
}

/** 生成 [min, max] 范围内的随机整数（包含边界） */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** 生成 [min, max] 范围内的随机浮点数 */
export function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}
