export class Backtracking {
  static permutations<T>(arr: T[]): T[][] {
    const result: T[][] = [];

    const backtrack = (current: T[], remaining: T[]) => {
      if (remaining.length === 0) {
        result.push([...current]);
        return;
      }

      for (let i = 0; i < remaining.length; i++) {
        current.push(remaining[i]);
        backtrack(current, [...remaining.slice(0, i), ...remaining.slice(i + 1)]);
        current.pop();
      }
    };

    backtrack([], arr);
    return result;
  }

  static combinations<T>(arr: T[], k: number): T[][] {
    const result: T[][] = [];

    const backtrack = (start: number, current: T[]) => {
      if (current.length === k) {
        result.push([...current]);
        return;
      }

      for (let i = start; i < arr.length; i++) {
        current.push(arr[i]);
        backtrack(i + 1, current);
        current.pop();
      }
    };

    backtrack(0, []);
    return result;
  }

  static powerSet<T>(arr: T[]): T[][] {
    const result: T[][] = [[]];

    for (const item of arr) {
      const len = result.length;
      for (let i = 0; i < len; i++) {
        result.push([...result[i], item]);
      }
    }

    return result;
  }
}
