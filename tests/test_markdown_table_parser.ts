/**
 * Markdown 表格解析器测试
 * 解析 Markdown 表格为结构化数据
 *
 * 运行方式：npx tsx tests/test_markdown_table_parser.ts
 */
import {
  MarkdownTableParser,
  type TableData,
  type TableCell,
} from '../src/services/markdown_table_parser.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：基础表格解析
  {
    const md = `| Name | Age |
| --- | --- |
| Alice | 30 |
| Bob | 25 |`;
    const table = MarkdownTableParser.parse(md);
    assert('基础-有表格', table !== null);
    assert('基础-2列', table?.headers.length === 2);
    assert('基础-2行数据', table?.rows.length === 2);
    assert('基础-第一个header', table?.headers[0] === 'Name');
  }

  // 测试 2：空表格（只有 header）
  {
    const md = `| Col1 | Col2 |
| --- | --- |`;
    const table = MarkdownTableParser.parse(md);
    assert('空表格-有header', table !== null && table.headers.length === 2);
    assert('空表格-无数据行', table?.rows.length === 0);
  }

  // 测试 3：无效表格返回 null
  {
    const md = `这不是表格`;
    const table = MarkdownTableParser.parse(md);
    assert('无效-返回null', table === null);
  }

  // 测试 4：单元格内容 trim
  {
    const md = `| Name  |  Age  |
| --- | --- |
|  Alice  |  30  |`;
    const table = MarkdownTableParser.parse(md);
    assert('trim-header', table?.headers[0] === 'Name');
    assert('trim-cell', table?.rows[0][0] === 'Alice');
  }

  // 测试 5：对齐信息解析
  {
    const md = `| Left | Center | Right |
| :--- | :---: | ---: |
| A | B | C |`;
    const table = MarkdownTableParser.parse(md);
    assert('对齐-left', table?.alignments[0] === 'left');
    assert('对齐-center', table?.alignments[1] === 'center');
    assert('对齐-right', table?.alignments[2] === 'right');
  }

  // 测试 6：默认对齐为 left
  {
    const md = `| Col1 | Col2 |
| --- | --- |
| A | B |`;
    const table = MarkdownTableParser.parse(md);
    assert('默认对齐-left', table?.alignments.every(a => a === 'left'));
  }

  // 测试 7：extractAll 提取多个表格
  {
    const md = `表格1：
| A | B |
| --- | --- |
| 1 | 2 |

表格2：
| X | Y |
| --- | --- |
| 3 | 4 |`;
    const tables = MarkdownTableParser.extractAll(md);
    assert('多表格-数量2', tables.length === 2);
    assert('多表格-第一个header', tables[0].headers[0] === 'A');
    assert('多表格-第二个header', tables[1].headers[0] === 'X');
  }

  // 测试 8：toJSON 转为对象数组
  {
    const md = `| Name | Age |
| --- | --- |
| Alice | 30 |
| Bob | 25 |`;
    const table = MarkdownTableParser.parse(md);
    const json = table?.toJSON();
    assert('toJSON-数组长度2', json?.length === 2);
    assert('toJSON-第一个对象', json?.[0].Name === 'Alice');
    assert('toJSON-Age字段', json?.[0].Age === '30');
  }

  // 测试 9：列数不一致（补空字符串）
  {
    const md = `| A | B | C |
| --- | --- | --- |
| 1 | 2 |
| 3 | 4 | 5 | 6 |`;
    const table = MarkdownTableParser.parse(md);
    assert('列数不一致-第一行补空', table?.rows[0].length === 3);
    assert('列数不一致-第二行截断', table?.rows[1].length === 3);
  }

  // 测试 10：空单元格
  {
    const md = `| A | B |
| --- | --- |
| 1 |  |
|  | 2 |`;
    const table = MarkdownTableParser.parse(md);
    assert('空单元格-第一行B为空', table?.rows[0][1] === '');
    assert('空单元格-第二行A为空', table?.rows[1][0] === '');
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
