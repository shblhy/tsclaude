/**
 * JsonPatchApplier - JSON Patch 应用器（RFC 6902）
 *
 * 支持的操作：add / remove / replace / move / copy / test
 * - 使用 JSON Pointer（RFC 6901）寻址
 * - 不修改原始文档，返回新文档
 */

export type JsonPatchOp = "add" | "remove" | "replace" | "move" | "copy" | "test";

export interface JsonPatchOperation {
  op: JsonPatchOp;
  path: string;
  value?: unknown;
  from?: string;
}

/** 将 JSON Pointer 路径解析为键数组 */
function parsePath(pointer: string): string[] {
  if (pointer === "") return [];
  if (!pointer.startsWith("/")) {
    throw new Error(`Invalid JSON Pointer: "${pointer}"`);
  }
  return pointer
    .slice(1)
    .split("/")
    .map((seg) => seg.replace(/~1/g, "/").replace(/~0/g, "~"));
}

/** 深克隆 */
function clone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val));
}

/** 获取路径指向的父节点及最后一个键 */
function getParent(
  root: unknown,
  segments: string[]
): { parent: Record<string, unknown> | unknown[]; key: string } {
  let node: unknown = root;
  for (let i = 0; i < segments.length - 1; i++) {
    const seg = segments[i];
    if (Array.isArray(node)) {
      node = (node as unknown[])[Number(seg)];
    } else {
      node = (node as Record<string, unknown>)[seg];
    }
    if (node === undefined || node === null) {
      throw new Error(`Path segment "${seg}" not found`);
    }
  }
  return {
    parent: node as Record<string, unknown> | unknown[],
    key: segments[segments.length - 1],
  };
}

/** 从节点读取值 */
function getValue(root: unknown, segments: string[]): unknown {
  let node: unknown = root;
  for (const seg of segments) {
    if (Array.isArray(node)) {
      node = (node as unknown[])[Number(seg)];
    } else {
      node = (node as Record<string, unknown>)[seg];
    }
  }
  return node;
}

/** 在父节点上设置值 */
function setValue(
  parent: Record<string, unknown> | unknown[],
  key: string,
  value: unknown
): void {
  if (Array.isArray(parent)) {
    if (key === "-") {
      parent.push(value);
    } else {
      parent[Number(key)] = value;
    }
  } else {
    (parent as Record<string, unknown>)[key] = value;
  }
}

/** 从父节点删除值 */
function deleteValue(
  parent: Record<string, unknown> | unknown[],
  key: string
): void {
  if (Array.isArray(parent)) {
    parent.splice(Number(key), 1);
  } else {
    delete (parent as Record<string, unknown>)[key];
  }
}

/**
 * 对 document 应用 patches，返回新文档（原始文档不被修改）
 */
export function applyPatch<T>(document: T, patches: JsonPatchOperation[]): T {
  let doc = clone(document);

  for (const patch of patches) {
    const segs = parsePath(patch.path);

    switch (patch.op) {
      case "add": {
        if (segs.length === 0) {
          doc = patch.value as T;
        } else {
          const { parent, key } = getParent(doc, segs);
          setValue(parent, key, clone(patch.value));
        }
        break;
      }

      case "remove": {
        const { parent, key } = getParent(doc, segs);
        deleteValue(parent, key);
        break;
      }

      case "replace": {
        const { parent, key } = getParent(doc, segs);
        setValue(parent, key, clone(patch.value));
        break;
      }

      case "move": {
        if (!patch.from) throw new Error("move requires 'from'");
        const fromSegs = parsePath(patch.from);
        const val = clone(getValue(doc, fromSegs));
        const { parent: fp, key: fk } = getParent(doc, fromSegs);
        deleteValue(fp, fk);
        if (segs.length === 0) {
          doc = val as T;
        } else {
          const { parent, key } = getParent(doc, segs);
          setValue(parent, key, val);
        }
        break;
      }

      case "copy": {
        if (!patch.from) throw new Error("copy requires 'from'");
        const fromSegs = parsePath(patch.from);
        const val = clone(getValue(doc, fromSegs));
        if (segs.length === 0) {
          doc = val as T;
        } else {
          const { parent, key } = getParent(doc, segs);
          setValue(parent, key, val);
        }
        break;
      }

      case "test": {
        const current = getValue(doc, segs);
        if (JSON.stringify(current) !== JSON.stringify(patch.value)) {
          throw new Error(
            `Test failed at "${patch.path}": expected ${JSON.stringify(patch.value)}, got ${JSON.stringify(current)}`
          );
        }
        break;
      }

      default:
        throw new Error(`Unknown op: ${(patch as JsonPatchOperation).op}`);
    }
  }

  return doc;
}
