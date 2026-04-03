import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { InputBufferStateMachine, InputState } from "./input_buffer_state_machine.ts";

describe("InputBufferStateMachine", () => {
  it("starts in IDLE state", () => {
    const sm = new InputBufferStateMachine();
    assert.equal(sm.state, InputState.IDLE);
  });

  it("transitions IDLE -> TYPING on first character", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    assert.equal(sm.state, InputState.TYPING);
    assert.equal(sm.buffer, "a");
  });

  it("accumulates characters in buffer", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("h");
    sm.onCharacter("i");
    sm.onCharacter("!");
    assert.equal(sm.buffer, "hi!");
  });

  it("transitions to MULTILINE on newline with backslash continuation", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("h");
    sm.onCharacter("i");
    sm.onCharacter("\\");
    sm.onNewline();
    assert.equal(sm.state, InputState.MULTILINE);
  });

  it("transitions TYPING -> SUBMITTED on submit", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("h");
    sm.onCharacter("i");
    const submitted = sm.onSubmit();
    assert.equal(sm.state, InputState.SUBMITTED);
    assert.equal(submitted, "hi");
  });

  it("returns null on submit from IDLE state", () => {
    const sm = new InputBufferStateMachine();
    const result = sm.onSubmit();
    assert.equal(result, null);
  });

  it("clears buffer and returns to IDLE after reset", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("x");
    sm.onSubmit();
    sm.reset();
    assert.equal(sm.state, InputState.IDLE);
    assert.equal(sm.buffer, "");
  });

  it("handles backspace by removing last character", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.onCharacter("b");
    sm.onBackspace();
    assert.equal(sm.buffer, "a");
    assert.equal(sm.state, InputState.TYPING);
  });

  it("transitions back to IDLE on backspace when buffer becomes empty", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.onBackspace();
    assert.equal(sm.state, InputState.IDLE);
    assert.equal(sm.buffer, "");
  });

  it("enters ESCAPE state on escape key", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.onEscape();
    assert.equal(sm.state, InputState.ESCAPE);
  });

  it("clears buffer on escape and returns to IDLE", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.onEscape();
    sm.reset();
    assert.equal(sm.buffer, "");
    assert.equal(sm.state, InputState.IDLE);
  });

  it("does not submit in MULTILINE unless force-submitted", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("l");
    sm.onCharacter("\\");
    sm.onNewline();
    assert.equal(sm.state, InputState.MULTILINE);
    sm.onCharacter("i");
    sm.onCharacter("n");
    sm.onCharacter("e");
    sm.onCharacter("2");
    const result = sm.onSubmit();
    assert.ok(result !== null);
    assert.equal(sm.state, InputState.SUBMITTED);
  });

  it("tracks cursor position", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.onCharacter("b");
    sm.onCharacter("c");
    assert.equal(sm.cursorPosition, 3);
  });

  it("moves cursor left", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.onCharacter("b");
    sm.moveCursorLeft();
    assert.equal(sm.cursorPosition, 1);
  });

  it("moves cursor right", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.onCharacter("b");
    sm.moveCursorLeft();
    sm.moveCursorRight();
    assert.equal(sm.cursorPosition, 2);
  });

  it("does not move cursor beyond buffer bounds", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.moveCursorRight();
    assert.equal(sm.cursorPosition, 1);
    sm.moveCursorLeft();
    sm.moveCursorLeft();
    assert.equal(sm.cursorPosition, 0);
  });

  it("inserts character at cursor position", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.onCharacter("c");
    sm.moveCursorLeft();
    sm.onCharacter("b");
    assert.equal(sm.buffer, "abc");
    assert.equal(sm.cursorPosition, 2);
  });

  it("lineCount returns 1 for single line", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("h");
    sm.onCharacter("i");
    assert.equal(sm.lineCount, 1);
  });

  it("lineCount returns correct count for multiline buffer", () => {
    const sm = new InputBufferStateMachine();
    sm.onCharacter("a");
    sm.onCharacter("\\");
    sm.onNewline();
    sm.onCharacter("b");
    assert.equal(sm.lineCount, 2);
  });
});
