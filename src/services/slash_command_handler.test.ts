import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SlashCommandHandler } from "./slash_command_handler.ts";

describe("SlashCommandHandler", () => {
  it("returns false for non-slash input", () => {
    const h = new SlashCommandHandler();
    assert.equal(h.isSlashCommand("hello world"), false);
  });

  it("returns true for slash input", () => {
    const h = new SlashCommandHandler();
    assert.equal(h.isSlashCommand("/help"), true);
  });

  it("parses command name and args", () => {
    const h = new SlashCommandHandler();
    const parsed = h.parse("/compact summary");
    assert.equal(parsed?.name, "compact");
    assert.deepEqual(parsed?.args, ["summary"]);
  });

  it("parses command with no args", () => {
    const h = new SlashCommandHandler();
    const parsed = h.parse("/help");
    assert.equal(parsed?.name, "help");
    assert.deepEqual(parsed?.args, []);
  });

  it("returns null for non-slash input parse", () => {
    const h = new SlashCommandHandler();
    assert.equal(h.parse("not a command"), null);
  });

  it("register and execute a command", async () => {
    const h = new SlashCommandHandler();
    let called = false;
    h.register("greet", async (_args) => { called = true; return "hello"; });
    const result = await h.execute("/greet");
    assert.equal(called, true);
    assert.equal(result?.output, "hello");
  });

  it("execute returns null for unknown command", async () => {
    const h = new SlashCommandHandler();
    const result = await h.execute("/unknown");
    assert.equal(result, null);
  });

  it("passes args to command handler", async () => {
    const h = new SlashCommandHandler();
    h.register("echo", async (args) => args.join(" "));
    const result = await h.execute("/echo foo bar");
    assert.equal(result?.output, "foo bar");
  });

  it("registeredCommands returns all command names", () => {
    const h = new SlashCommandHandler();
    h.register("cmd1", async () => "");
    h.register("cmd2", async () => "");
    const cmds = h.registeredCommands();
    assert.ok(cmds.includes("cmd1") && cmds.includes("cmd2"));
  });

  it("unregister removes a command", async () => {
    const h = new SlashCommandHandler();
    h.register("tmp", async () => "output");
    h.unregister("tmp");
    const result = await h.execute("/tmp");
    assert.equal(result, null);
  });

  it("completions returns matching command names for prefix", () => {
    const h = new SlashCommandHandler();
    h.register("compact", async () => "");
    h.register("clear", async () => "");
    h.register("help", async () => "");
    const matches = h.completions("/c");
    assert.ok(matches.includes("compact") && matches.includes("clear"));
    assert.ok(!matches.includes("help"));
  });

  it("commandCount returns registered count", () => {
    const h = new SlashCommandHandler();
    h.register("a", async () => "");
    h.register("b", async () => "");
    assert.equal(h.commandCount(), 2);
  });
});
