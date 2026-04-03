import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SchemaValidator, Schema } from "./schema_validator.js";

describe("SchemaValidator", () => {
  it("验证 string 类型", () => {
    const v = new SchemaValidator();
    const schema: Schema = { type: "string" };
    assert.deepEqual(v.validate("hello", schema), { valid: true, errors: [] });
    const result = v.validate(42, schema);
    assert.equal(result.valid, false);
    assert.ok(result.errors.length > 0);
  });

  it("验证 number 类型", () => {
    const v = new SchemaValidator();
    assert.equal(v.validate(3.14, { type: "number" }).valid, true);
    assert.equal(v.validate("str", { type: "number" }).valid, false);
  });

  it("验证 boolean 类型", () => {
    const v = new SchemaValidator();
    assert.equal(v.validate(true, { type: "boolean" }).valid, true);
    assert.equal(v.validate(0, { type: "boolean" }).valid, false);
  });

  it("验证 null 类型", () => {
    const v = new SchemaValidator();
    assert.equal(v.validate(null, { type: "null" }).valid, true);
    assert.equal(v.validate(undefined, { type: "null" }).valid, false);
  });

  it("验证 array 类型", () => {
    const v = new SchemaValidator();
    const schema: Schema = { type: "array", items: { type: "number" } };
    assert.equal(v.validate([1, 2, 3], schema).valid, true);
    assert.equal(v.validate([1, "x", 3], schema).valid, false);
    assert.equal(v.validate("not array", schema).valid, false);
  });

  it("验证 object 类型及 required", () => {
    const v = new SchemaValidator();
    const schema: Schema = {
      type: "object",
      properties: {
        name: { type: "string" },
        age: { type: "number" },
      },
      required: ["name"],
    };
    assert.equal(v.validate({ name: "Alice", age: 30 }, schema).valid, true);
    assert.equal(v.validate({ name: "Alice" }, schema).valid, true);
    assert.equal(v.validate({ age: 30 }, schema).valid, false); // missing required
    assert.equal(v.validate({ name: 123 }, schema).valid, false); // wrong type
  });

  it("string minLength / maxLength", () => {
    const v = new SchemaValidator();
    const schema: Schema = { type: "string", minLength: 3, maxLength: 5 };
    assert.equal(v.validate("abc", schema).valid, true);
    assert.equal(v.validate("ab", schema).valid, false);
    assert.equal(v.validate("toolong", schema).valid, false);
  });

  it("number minimum / maximum", () => {
    const v = new SchemaValidator();
    const schema: Schema = { type: "number", minimum: 0, maximum: 100 };
    assert.equal(v.validate(50, schema).valid, true);
    assert.equal(v.validate(-1, schema).valid, false);
    assert.equal(v.validate(101, schema).valid, false);
  });

  it("enum 验证枚举值", () => {
    const v = new SchemaValidator();
    const schema: Schema = { enum: ["red", "green", "blue"] };
    assert.equal(v.validate("red", schema).valid, true);
    assert.equal(v.validate("yellow", schema).valid, false);
  });

  it("errors 包含具体路径信息", () => {
    const v = new SchemaValidator();
    const schema: Schema = {
      type: "object",
      properties: { age: { type: "number" } },
      required: ["age"],
    };
    const result = v.validate({}, schema);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes("age")));
  });
});
