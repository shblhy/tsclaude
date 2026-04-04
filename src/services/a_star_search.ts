export interface GridNode {
  row: number;
  col: number;
}

function heuristic(a: GridNode, b: GridNode): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function nodeKey(n: GridNode): string {
  return `${n.row},${n.col}`;
}

export function aStarSearch(
  start: GridNode,
  goal: GridNode,
  rows: number,
  cols: number,
  blocked: Set<string>
): GridNode[] | null {
  const startKey = nodeKey(start);
  const goalKey = nodeKey(goal);

  if (startKey === goalKey) return [{ ...start }];

  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const cameFrom = new Map<string, string>();
  const openSet = new Set<string>();

  gScore.set(startKey, 0);
  fScore.set(startKey, heuristic(start, goal));
  openSet.add(startKey);

  const nodeMap = new Map<string, GridNode>();
  nodeMap.set(startKey, start);

  const directions = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  while (openSet.size > 0) {
    let current = '';
    let lowestF = Infinity;
    for (const key of openSet) {
      const f = fScore.get(key) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        current = key;
      }
    }

    if (current === goalKey) {
      const path: GridNode[] = [];
      let cur: string | undefined = current;
      while (cur !== undefined) {
        path.unshift(nodeMap.get(cur)!);
        cur = cameFrom.get(cur);
      }
      return path;
    }

    openSet.delete(current);
    const currentNode = nodeMap.get(current)!;

    for (const dir of directions) {
      const neighbor: GridNode = {
        row: currentNode.row + dir.row,
        col: currentNode.col + dir.col,
      };
      if (neighbor.row < 0 || neighbor.row >= rows || neighbor.col < 0 || neighbor.col >= cols) {
        continue;
      }
      const neighborKey = nodeKey(neighbor);
      if (blocked.has(neighborKey)) continue;

      const tentativeG = (gScore.get(current) ?? Infinity) + 1;
      if (tentativeG < (gScore.get(neighborKey) ?? Infinity)) {
        cameFrom.set(neighborKey, current);
        gScore.set(neighborKey, tentativeG);
        fScore.set(neighborKey, tentativeG + heuristic(neighbor, goal));
        nodeMap.set(neighborKey, neighbor);
        openSet.add(neighborKey);
      }
    }
  }

  return null;
}
