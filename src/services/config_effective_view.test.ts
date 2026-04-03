import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ConfigEffectiveView, ConfigLayer } from "./config_effective_view.ts";

describe("ConfigEffectiveView", () => {
  it("returns empty view when no layers added", () => {
    const view = new ConfigEffectiveView();
    const effective = view.compute();
    assert.deepEqual(effective, {});
  });

  it("returns values from single layer", () => {
    const view = new ConfigEffectiveView();
    view.addLayer(ConfigLayer.USER, { model: "claude-3-5-sonnet", temperature: 0.7 });
    const effective = view.compute();
    assert.equal(effective.model, "claude-3-5-sonnet");
    assert.equal(effective.temperature, 0.7);
  });

  it("higher priority layer overrides lower priority", () => {
    const view = new ConfigEffectiveView();
    view.addLayer(ConfigLayer.PROJECT, { model: "claude-3-sonnet" });
    view.addLayer(ConfigLayer.USER, { model: "claude-3-5-sonnet" });
    const effective = view.compute();
    // USER overrides PROJECT (higher priority: POLICY > FLAG > USER > PROJECT)
    assert.equal(effective.model, "claude-3-5-sonnet");
  });

  it("priority order: POLICY > FLAG > USER > PROJECT > LOCAL > COMMAND", () => {
    const view = new ConfigEffectiveView();
    view.addLayer(ConfigLayer.COMMAND, { debug: "command" });
    view.addLayer(ConfigLayer.LOCAL, { debug: "local" });
    view.addLayer(ConfigLayer.PROJECT, { debug: "project" });
    view.addLayer(ConfigLayer.USER, { debug: "user" });
    view.addLayer(ConfigLayer.FLAG, { debug: "flag" });
    view.addLayer(ConfigLayer.POLICY, { debug: "policy" });
    const effective = view.compute();
    assert.equal(effective.debug, "policy");
  });

  it("keys not in higher priority layers fall through to lower layers", () => {
    const view = new ConfigEffectiveView();
    view.addLayer(ConfigLayer.USER, { theme: "dark", model: "sonnet" });
    view.addLayer(ConfigLayer.FLAG, { model: "opus" });
    const effective = view.compute();
    assert.equal(effective.model, "opus"); // FLAG wins
    assert.equal(effective.theme, "dark"); // only in USER
  });

  it("sourceOf returns which layer a key comes from", () => {
    const view = new ConfigEffectiveView();
    view.addLayer(ConfigLayer.USER, { model: "sonnet" });
    view.addLayer(ConfigLayer.FLAG, { verbose: true });
    assert.equal(view.sourceOf("model"), ConfigLayer.USER);
    assert.equal(view.sourceOf("verbose"), ConfigLayer.FLAG);
  });

  it("sourceOf returns null for unknown key", () => {
    const view = new ConfigEffectiveView();
    assert.equal(view.sourceOf("nonexistent"), null);
  });

  it("get returns effective value for a key", () => {
    const view = new ConfigEffectiveView();
    view.addLayer(ConfigLayer.USER, { maxTokens: 4096 });
    assert.equal(view.get("maxTokens"), 4096);
  });

  it("get returns undefined for missing key", () => {
    const view = new ConfigEffectiveView();
    assert.equal(view.get("missing"), undefined);
  });

  it("allKeys returns union of all keys across layers", () => {
    const view = new ConfigEffectiveView();
    view.addLayer(ConfigLayer.USER, { a: 1, b: 2 });
    view.addLayer(ConfigLayer.FLAG, { b: 99, c: 3 });
    const keys = view.allKeys().sort();
    assert.deepEqual(keys, ["a", "b", "c"]);
  });

  it("toAnnotatedMap returns each key with value and source", () => {
    const view = new ConfigEffectiveView();
    view.addLayer(ConfigLayer.USER, { model: "sonnet" });
    view.addLayer(ConfigLayer.FLAG, { debug: true });
    const annotated = view.toAnnotatedMap();
    assert.equal(annotated.model.source, ConfigLayer.USER);
    assert.equal(annotated.model.value, "sonnet");
    assert.equal(annotated.debug.source, ConfigLayer.FLAG);
    assert.equal(annotated.debug.value, true);
  });

  it("clear removes all layers", () => {
    const view = new ConfigEffectiveView();
    view.addLayer(ConfigLayer.USER, { x: 1 });
    view.clear();
    assert.deepEqual(view.compute(), {});
  });
});
