import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TemplateVariableResolver } from "./template_variable_resolver.ts";

describe("TemplateVariableResolver", () => {
  it("resolves simple variable", () => {
    const r = new TemplateVariableResolver({ name: "Alice" });
    assert.equal(r.resolve("Hello, {{name}}!"), "Hello, Alice!");
  });

  it("resolves multiple variables in one string", () => {
    const r = new TemplateVariableResolver({ a: "foo", b: "bar" });
    assert.equal(r.resolve("{{a}} and {{b}}"), "foo and bar");
  });

  it("leaves unknown variables as-is by default", () => {
    const r = new TemplateVariableResolver({});
    assert.equal(r.resolve("Hello {{unknown}}"), "Hello {{unknown}}");
  });

  it("uses default value when variable missing and default provided via |", () => {
    const r = new TemplateVariableResolver({});
    assert.equal(r.resolve("Value: {{missing|fallback}}"), "Value: fallback");
  });

  it("registered variable takes precedence over default", () => {
    const r = new TemplateVariableResolver({ x: "real" });
    assert.equal(r.resolve("{{x|default}}"), "real");
  });

  it("set adds or updates a variable", () => {
    const r = new TemplateVariableResolver({});
    r.set("greeting", "Hi");
    assert.equal(r.resolve("{{greeting}} world"), "Hi world");
  });

  it("delete removes a variable", () => {
    const r = new TemplateVariableResolver({ k: "v" });
    r.delete("k");
    assert.equal(r.resolve("{{k}}"), "{{k}}");
  });

  it("missingVariables returns list of unresolved variable names", () => {
    const r = new TemplateVariableResolver({ a: "1" });
    r.resolve("{{a}} {{b}} {{c}}");
    const missing = r.missingVariables("{{a}} {{b}} {{c}}");
    assert.deepEqual(missing.sort(), ["b", "c"]);
  });

  it("has returns true for registered variable", () => {
    const r = new TemplateVariableResolver({ x: "1" });
    assert.equal(r.has("x"), true);
    assert.equal(r.has("y"), false);
  });

  it("resolveAll applies resolver to array of templates", () => {
    const r = new TemplateVariableResolver({ name: "Bob" });
    const results = r.resolveAll(["Hello {{name}}", "Bye {{name}}"]);
    assert.deepEqual(results, ["Hello Bob", "Bye Bob"]);
  });

  it("variableCount returns number of registered variables", () => {
    const r = new TemplateVariableResolver({ a: "1", b: "2" });
    assert.equal(r.variableCount(), 2);
  });

  it("handles empty template string", () => {
    const r = new TemplateVariableResolver({ x: "1" });
    assert.equal(r.resolve(""), "");
  });
});
