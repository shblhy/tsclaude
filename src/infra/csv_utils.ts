/**
 * 第1层：基础设施层 - CSV 工具
 *
 * 核心职责：
 * - CSV 解析和生成
 * - 处理引号和逗号
 */

export function parseCSV(csv: string): string[][] {
  const rows: string[][] = [];
  const lines = csv.split('\n');

  for (const line of lines) {
    if (!line.trim()) continue;

    const row: string[] = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        row.push(field);
        field = '';
      } else {
        field += char;
      }
    }
    row.push(field);
    rows.push(row);
  }

  return rows;
}

export function stringifyCSV(data: string[][]): string {
  return data.map(row =>
    row.map(field =>
      field.includes(',') ? `"${field}"` : field
    ).join(',')
  ).join('\n');
}
