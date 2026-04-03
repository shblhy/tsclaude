import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SystemPromptPartLoader } from "./system_prompt_part_loader.ts";

describe("SystemPromptPartLoader", () => {
  it("registers and loads a static part", async () => {
    const loader = new SystemPromptPartLoader();
    loader.register("identity", async () => "You are Claude Code.");
    const part = await loader.load("identity");
    assert.equal(part, "You are Claude Code.");
  });

  it("returns null for unregistered part name", async () => {
    const loader = new SystemPromptPartLoader();
    const part = await loader.load("unknown");
    assert.equal(part, null);
  });

  it("assembles multiple parts in registration order", async () => {
    const loader = new SystemPromptPartLoader();
    loader.register("identity", async () => "Identity.");
    loader.register("rules", async () => "Rules.");
    const assembled = await loader.assembleAll();
    assert.ok(assembled.indexOf("Identity.") < assembled.indexOf("Rules."));
  });

  it("joins parts with double newline by default", async () => {
    const loader = new SystemPromptPartLoader();
    loader.register("a", async () => "A");
    loader.register("b", async () => "B");
    const assembled = await loader.assembleAll();
    assert.equal(assembled, "A\n\nB");
  });

  it("allows custom separator", async () => {
    const loader = new SystemPromptPartLoader({ separator: "\n---\n" });
    loader.register("x", async () => "X");
    loader.register("y", async () => "Y");
    const assembled = await loader.assembleAll();
    assert.equal(assembled, "X\n---\nY");
  });

  it("skips null-returning parts during assembly", async () => {
    const loader = new SystemPromptPartLoader();
    loader.register("visible", async () => "Visible");
    loader.register("empty", async () => null);
    const assembled = await loader.assembleAll();
    assert.equal(assembled, "Visible");
  });

  it("skips empty string parts during assembly", async () => {
    const loader = new SystemPromptPartLoader();
    loader.register("text", async () => "Hello");
    loader.register("blank", async () => "");
    const assembled = await loader.assembleAll();
    assert.equal(assembled, "Hello");
  });

  it("lists registered part names in order", () => {
    const loader = new SystemPromptPartLoader();
    loader.register("first", async () => "A");
    loader.register("second", async () => "B");
    assert.deepEqual(loader.registeredParts(), ["first", "second"]);
  });

  it("unregisters a part", async () => {
    const loader = new SystemPromptPartLoader();
    loader.register("temp", async () => "Temp");
    loader.unregister("temp");
    const part = await loader.load("temp");
    assert.equal(part, null);
  });

  it("partCount reflects current registration", () => {
    const loader = new SystemPromptPartLoader();
    loader.register("a", async () => "A");
    loader.register("b", async () => "B");
    assert.equal(loader.partCount, 2);
    loader.unregister("a");
    assert.equal(loader.partCount, 1);
  });

  it("loadAll returns map of name to content", async () => {
    const loader = new SystemPromptPartLoader();
    loader.register("alpha", async () => "Alpha");
    loader.register("beta", async () => "Beta");
    const map = await loader.loadAll();
    assert.equal(map.get("alpha"), "Alpha");
    assert.equal(map.get("beta"), "Beta");
  });
});
