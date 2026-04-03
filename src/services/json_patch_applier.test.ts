import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyPatch, JsonPatchOperation } from "./json_patch_applier.js";

describe("JsonPatchApplier", () => {
  it("add 操作添加新属性", () => {
    const doc = { a: 1 };
    const result = applyPatch(doc, [{ op: "add", path: "/b", value: 2 }]);
    assert.deepEqual(result, { a: 1, b: 2 });
  });

  it("add 操作添加数组元素（-表示末尾）", () => {
    const doc = { arr: [1, 2, 3] };
    const result = applyPatch(doc, [{ op: "add", path: "/arr/-", value: 4 }]);
    assert.deepEqual(result, { arr: [1, 2, 3, 4] });
  });

  it("remove 操作删除属性", () => {
    const doc = { a: 1, b: 2 };
    const result = applyPatch(doc, [{ op: "remove", path: "/a" }]);
    assert.deepEqual(result, { b: 2 });
  });

  it("remove 操作删除数组元素", () => {
    const doc = { arr: [1, 2, 3] };
    const result = applyPatch(doc, [{ op: "remove", path: "/arr/1" }]);
    assert.deepEqual(result, { arr: [1, 3] });
  });

  it("replace 操作替换属性值", () => {
    const doc = { x: "old" };
    const result = applyPatch(doc, [{ op: "replace", path: "/x", value: "new" }]);
    assert.deepEqual(result, { x: "new" });
  });

  it("move 操作移动属性", () => {
    const doc = { a: { b: 1 }, c: 2 };
    const result = applyPatch(doc, [{ op: "move", from: "/a/b", path: "/d" }]);
    assert.deepEqual(result, { a: {}, c: 2, d: 1 });
  });

  it("copy 操作复制属性", () => {
    const doc = { src: "value", other: 99 };
    const result = applyPatch(doc, [{ op: "copy", from: "/src", path: "/dst" }]);
    assert.deepEqual(result, { src: "value", other: 99, dst: "value" });
  });

  it("test 操作验证值匹配时通过", () => {
    const doc = { a: 1 };
    assert.doesNotThrow(() =>
      applyPatch(doc, [{ op: "test", path: "/a", value: 1 }])
    );
  });

  it("test 操作验证值不匹配时抛出错误", () => {
    const doc = { a: 1 };
    assert.throws(
      () => applyPatch(doc, [{ op: "test", path: "/a", value: 2 }]),
      /Test failed/
    );
  });

  it("多操作顺序应用", () => {
    const doc = { name: "Alice", age: 30 };
    const patches: JsonPatchOperation[] = [
      { op: "replace", path: "/name", value: "Bob" },
      { op: "add", path: "/email", value: "bob@example.com" },
      { op: "remove", path: "/age" },
    ];
    const result = applyPatch(doc, patches);
    assert.deepEqual(result, { name: "Bob", email: "bob@example.com" });
  });

  it("原始文档不被修改", () => {
    const doc = { a: 1 };
    applyPatch(doc, [{ op: "add", path: "/b", value: 2 }]);
    assert.deepEqual(doc, { a: 1 });
  });
});
