/**
 * Flood Fill - 4-directional paint fill using DFS and BFS.
 * Classic algorithm used in paint programs and graph connected-component detection.
 */

const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]];

/** DFS flood fill. Modifies image in-place and returns it. */
export function floodFill(image: number[][], sr: number, sc: number, newColor: number): number[][] {
  const oldColor = image[sr][sc];
  if (oldColor === newColor) return image;
  const rows = image.length, cols = image[0].length;

  const dfs = (r: number, c: number) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return;
    if (image[r][c] !== oldColor) return;
    image[r][c] = newColor;
    for (const [dr, dc] of DIRS) dfs(r + dr, c + dc);
  };

  dfs(sr, sc);
  return image;
}

/** BFS flood fill. Modifies image in-place and returns it. */
export function floodFillBFS(image: number[][], sr: number, sc: number, newColor: number): number[][] {
  const oldColor = image[sr][sc];
  if (oldColor === newColor) return image;
  const rows = image.length, cols = image[0].length;
  const queue: [number, number][] = [[sr, sc]];
  image[sr][sc] = newColor;

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && image[nr][nc] === oldColor) {
        image[nr][nc] = newColor;
        queue.push([nr, nc]);
      }
    }
  }
  return image;
}
