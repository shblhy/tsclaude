/**
 * TwoPointer - 双指针算法工具集
 *
 * 实现常用的双指针算法：
 * - 两数之和（有序数组）
 * - 三数之和
 * - 移动窗口最大/小值
 * - 链表相遇检测辅助
 */

export interface TwoSumResult {
  indices: [number, number];
  values: [number, number];
}

export class TwoPointer {
  /**
   * 在有序数组中找两数之和等于 target（返回所有组合）
   */
  static twoSum(sorted: number[], target: number): TwoSumResult[] {
    const results: TwoSumResult[] = [];
    let left = 0;
    let right = sorted.length - 1;

    while (left < right) {
      const sum = sorted[left] + sorted[right];
      if (sum === target) {
        results.push({
          indices: [left, right],
          values: [sorted[left], sorted[right]],
        });
        left++;
        right--;
        // 跳过重复
        while (left < right && sorted[left] === sorted[left - 1]) left++;
        while (left < right && sorted[right] === sorted[right + 1]) right--;
      } else if (sum < target) {
        left++;
      } else {
        right--;
      }
    }
    return results;
  }

  /**
   * 在有序数组中找三数之和等于 target（返回所有不重复组合）
   */
  static threeSum(arr: number[], target: number = 0): number[][] {
    const sorted = [...arr].sort((a, b) => a - b);
    const results: number[][] = [];

    for (let i = 0; i < sorted.length - 2; i++) {
      if (i > 0 && sorted[i] === sorted[i - 1]) continue;
      let left = i + 1;
      let right = sorted.length - 1;

      while (left < right) {
        const sum = sorted[i] + sorted[left] + sorted[right];
        if (sum === target) {
          results.push([sorted[i], sorted[left], sorted[right]]);
          while (left < right && sorted[left] === sorted[left + 1]) left++;
          while (left < right && sorted[right] === sorted[right - 1]) right--;
          left++;
          right--;
        } else if (sum < target) {
          left++;
        } else {
          right--;
        }
      }
    }
    return results;
  }

  /**
   * 移除数组中值为 val 的元素（原地），返回新长度
   */
  static removeElement(arr: number[], val: number): number {
    let slow = 0;
    for (let fast = 0; fast < arr.length; fast++) {
      if (arr[fast] !== val) {
        arr[slow++] = arr[fast];
      }
    }
    return slow;
  }

  /**
   * 判断字符串是否为回文（忽略大小写和非字母数字）
   */
  static isPalindrome(s: string): boolean {
    const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
    let left = 0;
    let right = clean.length - 1;
    while (left < right) {
      if (clean[left] !== clean[right]) return false;
      left++;
      right--;
    }
    return true;
  }
}
