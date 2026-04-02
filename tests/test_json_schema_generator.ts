/**
 * JSON Schema 生成器测试
 * 从示例 JSON 数据生成 JSON Schema
 *
 * 运行方式：npx tsx tests/test_json_schema_generator.ts
 */
import {
  JsonSchemaGenerator,
  type JsonSchema,
} from '../src/services/json_schema_generator.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：基础类型推断
  {
    const schema = JsonSchemaGenerator.generate({ name: 'Alice', age: 30 });
    assert('基础-type=object', schema.type === 'object');
    assert('基础-有properties', schema.properties !== undefined);
    assert('基础-name为string', schema.properties?.name?.type === 'string');
    assert('基础-age为number', schema.properties?.age?.type === 'number');
  }

  // 测试 2：数组类型推断
  {
    const schema = JsonSchemaGenerator.generate({ items: [1, 2, 3] });
    assert('数组-items为array', schema.properties?.items?.type === 'array');
    assert('数组-items.items为number', schema.properties?.items?.items?.type === 'number');
  }

  // 测试 3：嵌套对象
  {
    const schema = JsonSchemaGenerator.generate({
      user: { name: 'Bob', age: 25 },
    });
    assert('嵌套-user为object', schema.properties?.user?.type === 'object');
    assert('嵌套-user.name为string', schema.properties?.user?.properties?.name?.type === 'string');
  }

  // 测试 4：布尔值类型
  {
    const schema = JsonSchemaGenerator.generate({ active: true });
    assert('布尔-type=boolean', schema.properties?.active?.type === 'boolean');
  }

  // 测试 5：null 值推断为 null 类型
  {
    const schema = JsonSchemaGenerator.generate({ value: null });
    assert('null-type=null', schema.properties?.value?.type === 'null');
  }

  // 测试 6：required 字段生成
  {
    const schema = JsonSchemaGenerator.generate({ a: 1, b: 2 });
    assert('required-包含a', schema.required?.includes('a'));
    assert('required-包含b', schema.required?.includes('b'));
  }

  // 测试 7：空对象
  {
    const schema = JsonSchemaGenerator.generate({});
    assert('空对象-type=object', schema.type === 'object');
    assert('空对象-properties为空', Object.keys(schema.properties ?? {}).length === 0);
  }

  // 测试 8：空数组（无法推断 items 类型）
  {
    const schema = JsonSchemaGenerator.generate({ list: [] });
    assert('空数组-type=array', schema.properties?.list?.type === 'array');
    // items 可能为 undefined 或 {}
  }

  // 测试 9：混合类型数组（取第一个元素类型）
  {
    const schema = JsonSchemaGenerator.generate({ mixed: [1, 'two', true] });
    assert('混合数组-items为number', schema.properties?.mixed?.items?.type === 'number');
  }

  // 测试 10：深层嵌套
  {
    const schema = JsonSchemaGenerator.generate({
      level1: {
        level2: {
          level3: { value: 'deep' },
        },
      },
    });
    assert('深层嵌套-level1为object', schema.properties?.level1?.type === 'object');
    assert('深层嵌套-level3.value为string',
      schema.properties?.level1?.properties?.level2?.properties?.level3?.properties?.value?.type === 'string');
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
