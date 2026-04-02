/**
 * 工具输入 JSON Schema 验证器测试
 * 测试在执行工具前验证输入参数满足 JSON Schema
 *
 * 运行方式：npx tsx tests/test_tool_input_validator.ts
 */
import {
  validateToolInput,
  ToolInputValidator,
  type SchemaValidationResult,
} from '../src/services/tool_input_validator.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 简单工具 schema
const bashSchema = {
  type: 'object',
  required: ['command'],
  properties: {
    command: { type: 'string', minLength: 1 },
    timeout: { type: 'number', minimum: 0, maximum: 300 },
    cwd: { type: 'string' },
  },
  additionalProperties: false,
};

// 测试 1：有效输入通过验证
{
  const result = validateToolInput({ command: 'ls -la' }, bashSchema);
  assert('有效输入-通过', result.valid === true, `errors: ${result.errors.join(', ')}`);
  assert('有效输入-无错误', result.errors.length === 0, `errors: ${result.errors}`);
}

// 测试 2：缺少必要字段
{
  const result = validateToolInput({}, bashSchema);
  assert('缺少必填-不通过', result.valid === false, `valid: ${result.valid}`);
  assert('缺少必填-有错误', result.errors.length > 0, `errors: ${result.errors}`);
}

// 测试 3：字段类型错误
{
  const result = validateToolInput({ command: 123 }, bashSchema);
  assert('类型错误-不通过', result.valid === false, `valid: ${result.valid}`);
}

// 测试 4：超出范围的数值
{
  const result = validateToolInput({ command: 'ls', timeout: 999 }, bashSchema);
  assert('超范围-不通过', result.valid === false, `valid: ${result.valid}`);
}

// 测试 5：额外字段被拒绝（additionalProperties: false）
{
  const result = validateToolInput({ command: 'ls', unknown_field: 'x' }, bashSchema);
  assert('额外字段-不通过', result.valid === false, `valid: ${result.valid}`);
}

// 测试 6：可选字段存在时通过
{
  const result = validateToolInput({ command: 'ls', timeout: 30 }, bashSchema);
  assert('可选字段-通过', result.valid === true, `errors: ${result.errors}`);
}

// 测试 7：空字符串（minLength: 1）不通过
{
  const result = validateToolInput({ command: '' }, bashSchema);
  assert('空字符串-不通过', result.valid === false, `valid: ${result.valid}`);
}

// 测试 8：ToolInputValidator 实例可缓存 schema
{
  const validator = new ToolInputValidator('Bash', bashSchema);
  const r1 = validator.validate({ command: 'echo hello' });
  const r2 = validator.validate({ command: 'pwd' });
  assert('实例验证-r1通过', r1.valid === true, `errors: ${r1.errors}`);
  assert('实例验证-r2通过', r2.valid === true, `errors: ${r2.errors}`);
}

// 测试 9：错误消息可读性（描述具体字段）
{
  const result = validateToolInput({ timeout: 'not-a-number' }, bashSchema);
  assert('错误消息-不通过', result.valid === false, `valid: ${result.valid}`);
  assert('错误消息-非空', result.errors.length > 0, `errors: ${result.errors}`);
}

// 测试 10：嵌套 schema 验证（properties 中有 object）
{
  const nestedSchema = {
    type: 'object',
    required: ['file'],
    properties: {
      file: {
        type: 'object',
        required: ['path'],
        properties: {
          path: { type: 'string' },
          encoding: { type: 'string', enum: ['utf-8', 'ascii'] },
        },
      },
    },
  };

  const validResult = validateToolInput({ file: { path: '/tmp/foo.txt', encoding: 'utf-8' } }, nestedSchema);
  assert('嵌套schema-有效通过', validResult.valid === true, `errors: ${validResult.errors}`);

  const invalidResult = validateToolInput({ file: { path: '/tmp/foo.txt', encoding: 'invalid' } }, nestedSchema);
  assert('嵌套schema-无效拒绝', invalidResult.valid === false, `valid: ${invalidResult.valid}`);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
