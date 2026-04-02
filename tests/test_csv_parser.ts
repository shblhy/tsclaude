/**
 * CSV 解析器测试
 * 解析 CSV 文本为结构化数据
 *
 * 运行方式：npx tsx tests/test_csv_parser.ts
 */
import {
  CsvParser,
  type CsvData,
} from '../src/services/csv_parser.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：基础解析（无 header 选项，所有行都是数据）
  {
    const csv = `name,age
Alice,30
Bob,25`;
    const data = CsvParser.parse(csv);
    assert('基础-3行', data.rows.length === 3, `rows=${data.rows.length}`);
    assert('基础-第一行name', data.rows[0][0] === 'name');
    assert('基础-第二行Alice', data.rows[1][0] === 'Alice');
  }

  // 测试 2：带 header 解析为对象
  {
    const csv = `name,age
Alice,30`;
    const data = CsvParser.parse(csv, { hasHeader: true });
    assert('header-有headers', data.headers?.length === 2);
    const obj = data.toObjects();
    assert('toObjects-name', obj[0].name === 'Alice');
    assert('toObjects-age', obj[0].age === '30');
  }

  // 测试 3：引号包裹的字段
  {
    const csv = `name,city
"Alice","New York"`;
    const data = CsvParser.parse(csv, { hasHeader: true });
    assert('引号-去除引号', data.rows[0][1] === 'New York');
  }

  // 测试 4：字段内包含逗号
  {
    const csv = `name,address
Alice,"123 Main St, Apt 4"`;
    const data = CsvParser.parse(csv, { hasHeader: true });
    assert('逗号-正确解析', data.rows[0][1] === '123 Main St, Apt 4');
  }

  // 测试 5：空字段
  {
    const csv = `a,b,c
1,,3`;
    const data = CsvParser.parse(csv, { hasHeader: true });
    assert('空字段-b为空', data.rows[0][1] === '');
  }

  // 测试 6：自定义分隔符
  {
    const csv = `name;age
Alice;30`;
    const data = CsvParser.parse(csv, { hasHeader: true, delimiter: ';' });
    assert('自定义分隔符-解析成功', data.rows[0][0] === 'Alice');
  }

  // 测试 7：空 CSV
  {
    const data = CsvParser.parse('');
    assert('空CSV-无行', data.rows.length === 0);
  }

  // 测试 8：只有 header
  {
    const csv = `name,age`;
    const data = CsvParser.parse(csv, { hasHeader: true });
    assert('只有header-无数据行', data.rows.length === 0);
  }

  // 测试 9：stringify 生成 CSV
  {
    const data: CsvData = {
      headers: ['name', 'age'],
      rows: [['Alice', '30'], ['Bob', '25']],
      toObjects: () => [],
    };
    const csv = CsvParser.stringify(data);
    assert('stringify-包含header', csv.includes('name,age'));
    assert('stringify-包含数据', csv.includes('Alice,30'));
  }

  // 测试 10：字段包含换行符（引号包裹）
  {
    const csv = `name,note
Alice,"Line1
Line2"`;
    const data = CsvParser.parse(csv, { hasHeader: true });
    assert('换行符-保留', data.rows[0][1].includes('\n'));
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
