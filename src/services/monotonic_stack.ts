export function nextGreaterElement(arr: number[]): number[] {
  const result = new Array(arr.length).fill(-1);
  const stack: number[] = [];
  for (let i = 0; i < arr.length; i++) {
    while (stack.length && arr[i] > arr[stack[stack.length - 1]]) {
      result[stack.pop()!] = arr[i];
    }
    stack.push(i);
  }
  return result;
}

export function largestRectangle(heights: number[]): number {
  const stack: number[] = [];
  let max = 0;
  const h = [...heights, 0];
  for (let i = 0; i < h.length; i++) {
    while (stack.length && h[i] < h[stack[stack.length - 1]]) {
      const height = h[stack.pop()!];
      const width = stack.length ? i - stack[stack.length - 1] - 1 : i;
      max = Math.max(max, height * width);
    }
    stack.push(i);
  }
  return max;
}
