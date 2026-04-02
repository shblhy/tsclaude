/**
 * URL 参数解析器测试
 * 解析和构建 URL 查询字符串
 *
 * 运行方式：npx tsx tests/test_url_query_parser.ts
 */
import {
  UrlQueryParser,
  type QueryParams,
} from '../src/services/url_query_parser.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：基础解析
  {
    const params = UrlQueryParser.parse('?name=Alice&age=30');
    assert('基础-name', params.name === 'Alice', `name=${params.name}`);
    assert('基础-age', params.age === '30', `age=${params.age}`);
  }

  // 测试 2：无 ? 前缀
  {
    const params = UrlQueryParser.parse('key=value');
    assert('无前缀-key', params.key === 'value');
  }

  // 测试 3：空字符串返回空对象
  {
    const params = UrlQueryParser.parse('');
    assert('空字符串-空对象', Object.keys(params).length === 0);
  }

  // 测试 4：URL 解码
  {
    const params = UrlQueryParser.parse('?name=Alice%20Bob&city=New%20York');
    assert('解码-name', params.name === 'Alice Bob', `name=${params.name}`);
    assert('解码-city', params.city === 'New York', `city=${params.city}`);
  }

  // 测试 5：重复参数（取最后一个）
  {
    const params = UrlQueryParser.parse('?key=first&key=second');
    assert('重复-取最后', params.key === 'second', `key=${params.key}`);
  }

  // 测试 6：无值参数（值为空字符串）
  {
    const params = UrlQueryParser.parse('?flag&key=value');
    assert('无值-flag为空', params.flag === '', `flag=${params.flag}`);
  }

  // 测试 7：stringify 构建查询字符串
  {
    const query = UrlQueryParser.stringify({ name: 'Alice', age: '30' });
    assert('stringify-包含name', query.includes('name=Alice'));
    assert('stringify-包含age', query.includes('age=30'));
  }

  // 测试 8：stringify URL 编码
  {
    const query = UrlQueryParser.stringify({ name: 'Alice Bob', city: 'New York' });
    assert('编码-包含%20', query.includes('%20') || query.includes('+'));
  }

  // 测试 9：stringify 空对象
  {
    const query = UrlQueryParser.stringify({});
    assert('stringify空-空字符串', query === '', `query=${query}`);
  }

  // 测试 10：往返转换（parse → stringify → parse）
  {
    const original = { name: 'Alice', age: '30', active: 'true' };
    const query = UrlQueryParser.stringify(original);
    const parsed = UrlQueryParser.parse(query);
    assert('往返-name', parsed.name === original.name);
    assert('往返-age', parsed.age === original.age);
    assert('往返-active', parsed.active === original.active);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
