import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { InputBufferController } from "./input_buffer_controller.js";

describe("InputBufferController", () => {
  it("starts empty with cursor at 0", () => {
    const ctrl = new InputBufferController();
    assert.equal(ctrl.value, "");
    assert.equal(ctrl.cursor, 0);
  });

  it("insert adds character at cursor position", () => {
    const ctrl = new InputBufferController();
    ctrl.insert("h");
    ctrl.insert("i");
    assert.equal(ctrl.value, "hi");
    assert.equal(ctrl.cursor, 2);
  });

  it("backspace removes character before cursor", () => {
    const ctrl = new InputBufferController();
    ctrl.setValue("hello");
    ctrl.moveCursorTo(5);
    ctrl.backspace();
    assert.equal(ctrl.value, "hell");
    assert.equal(ctrl.cursor, 4);
  });

  it("delete removes character at cursor", () => {
    const ctrl = new InputBufferController();
    ctrl.setValue("hello");
    ctrl.moveCursorTo(1);
    ctrl.delete();
    assert.equal(ctrl.value, "hllo");
    assert.equal(ctrl.cursor, 1);
  });

  it("moveCursorLeft decrements cursor", () => {
    const ctrl = new InputBufferController();
    ctrl.setValue("abc");
    ctrl.moveCursorTo(3);
    ctrl.moveCursorLeft();
    assert.equal(ctrl.cursor, 2);
  });

  it("moveCursorRight increments cursor", () => {
    const ctrl = new InputBufferController();
    ctrl.setValue("abc");
    ctrl.moveCursorTo(1);
    ctrl.moveCursorRight();
    assert.equal(ctrl.cursor, 2);
  });

  it("cursor clamps to valid range", () => {
    const ctrl = new InputBufferController();
    ctrl.setValue("ab");
    ctrl.moveCursorTo(-5);
    assert.equal(ctrl.cursor, 0);
    ctrl.moveCursorTo(100);
    assert.equal(ctrl.cursor, 2);
  });

  it("moveToHome moves cursor to 0", () => {
    const ctrl = new InputBufferController();
    ctrl.setValue("hello");
    ctrl.moveCursorTo(4);
    ctrl.moveToHome();
    assert.equal(ctrl.cursor, 0);
  });

  it("moveToEnd moves cursor to end", () => {
    const ctrl = new InputBufferController();
    ctrl.setValue("hello");
    ctrl.moveCursorTo(2);
    ctrl.moveToEnd();
    assert.equal(ctrl.cursor, 5);
  });

  it("clear resets value and cursor", () => {
    const ctrl = new InputBufferController();
    ctrl.setValue("hello");
    ctrl.moveCursorTo(3);
    ctrl.clear();
    assert.equal(ctrl.value, "");
    assert.equal(ctrl.cursor, 0);
  });
});
