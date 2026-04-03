import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AgentOutputSchemaValidator, SchemaViolation } from "./agent_output_schema_validator.js";

describe("AgentOutputSchemaValidator", () => {
  it("accepts valid output matching schema", () => {
    const v = new AgentOutputSchemaValidator({
      type: "object",
      required: ["summary"],
      properties: { summary: { type: "string" } },
    });
    const result = v.validate({ summary: "done" });
    assert.equal(result.valid, true);
    assert.equal(result.violations.length, 0);
  });

  it("rejects non-object when schema expects object", () => {
    const v = new AgentOutputSchemaValidator({ type: "object", required: [], properties: {} });
    const result = v.validate("not an object");
    assert.equal(result.valid, false);
    assert.ok(result.violations.some(vio => vio === SchemaViolation.WRONG_TYPE));
  });

  it("detects missing required field", () => {
    const v = new AgentOutputSchemaValidator({
      type: "object",
      required: ["name"],
      properties: { name: { type: "string" } },
    });
    const result = v.validate({});
    assert.equal(result.valid, false);
    assert.ok(result.violations.some(vio => vio === SchemaViolation.MISSING_REQUIRED));
  });

  it("detects wrong property type", () => {
    const v = new AgentOutputSchemaValidator({
      type: "object",
      required: ["count"],
      properties: { count: { type: "number" } },
    });
    const result = v.validate({ count: "not a number" });
    assert.equal(result.valid, false);
    assert.ok(result.violations.some(vio => vio === SchemaViolation.WRONG_TYPE));
  });

  it("accepts optional missing field", () => {
    const v = new AgentOutputSchemaValidator({
      type: "object",
      required: [],
      properties: { optional: { type: "string" } },
    });
    const result = v.validate({});
    assert.equal(result.valid, true);
  });

  it("detects null value for required non-nullable field", () => {
    const v = new AgentOutputSchemaValidator({
      type: "object",
      required: ["value"],
      properties: { value: { type: "string" } },
    });
    const result = v.validate({ value: null });
    assert.equal(result.valid, false);
    assert.ok(result.violations.some(vio => vio === SchemaViolation.NULL_VALUE));
  });

  it("violationMessages returns human-readable strings", () => {
    const v = new AgentOutputSchemaValidator({
      type: "object",
      required: ["x"],
      properties: { x: { type: "number" } },
    });
    const result = v.validate({});
    assert.ok(result.violationMessages.length > 0);
    assert.ok(typeof result.violationMessages[0] === "string");
  });

  it("isCompatible returns true for valid data", () => {
    const v = new AgentOutputSchemaValidator({
      type: "object",
      required: [],
      properties: {},
    });
    assert.equal(v.isCompatible({}), true);
  });

  it("isCompatible returns false for invalid data", () => {
    const v = new AgentOutputSchemaValidator({
      type: "object",
      required: ["must"],
      properties: { must: { type: "string" } },
    });
    assert.equal(v.isCompatible({}), false);
  });

  it("validates string type schema", () => {
    const v = new AgentOutputSchemaValidator({ type: "string" });
    assert.equal(v.validate("hello").valid, true);
    assert.equal(v.validate(42).valid, false);
  });
});
