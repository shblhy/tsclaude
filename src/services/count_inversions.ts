/**
 * Count Inversions using Merge Sort
 * An inversion is a pair (i,j) where i < j but arr[i] > arr[j].
 * Modified merge sort counts inversions in O(n log n).
 */
export class CountInversions {
  /** Count inversions in the array */
  count(arr: number[]): number {
    if (arr.length <= 1) return 0;
    const [, inv] = this.mergeSort([...arr]);
    return inv;
  }

  private mergeSort(arr: number[]): [number[], number] {
    const n = arr.length;
    if (n <= 1) return [arr, 0];

    const mid = Math.floor(n / 2);
    const [left, leftInv] = this.mergeSort(arr.slice(0, mid));
    const [right, rightInv] = this.mergeSort(arr.slice(mid));
    const [merged, splitInv] = this.merge(left, right);

    return [merged, leftInv + rightInv + splitInv];
  }

  private merge(left: number[], right: number[]): [number[], number] {
    const result: number[] = [];
    let i = 0, j = 0;
    let inversions = 0;

    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) {
        result.push(left[i++]);
      } else {
        // All remaining left elements form inversions with right[j]
        inversions += left.length - i;
        result.push(right[j++]);
      }
    }

    while (i < left.length) result.push(left[i++]);
    while (j < right.length) result.push(right[j++]);

    return [result, inversions];
  }
}
