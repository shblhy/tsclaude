interface ANSResult {
  left: number[];  // index of nearest smaller to left, -1 if none
  right: number[]; // index of nearest smaller to right, -1 if none
}

export function allNearestSmaller(arr: number[]): ANSResult {
  const n = arr.length;
  const left = new Array(n).fill(-1);
  const right = new Array(n).fill(-1);
  const stack: number[] = [];

  // Left pass
  for (let i = 0; i < n; i++) {
    while (stack.length > 0 && arr[stack[stack.length - 1]] >= arr[i]) {
      stack.pop();
    }
    left[i] = stack.length > 0 ? stack[stack.length - 1] : -1;
    stack.push(i);
  }

  // Right pass
  stack.length = 0;
  for (let i = n - 1; i >= 0; i--) {
    while (stack.length > 0 && arr[stack[stack.length - 1]] >= arr[i]) {
      stack.pop();
    }
    right[i] = stack.length > 0 ? stack[stack.length - 1] : -1;
    stack.push(i);
  }

  return { left, right };
}
