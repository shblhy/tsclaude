import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  Lens,
  makeLens,
  view,
  set,
  over,
  composeLens,
  Prism,
  makePrism,
  preview,
  review,
  Traversal,
  makeTraversal,
  toList,
  traverseSet,
} from "./optics.js";

interface Address { street: string; city: string }
interface Person { name: string; age: number; address: Address }

const ageLens = makeLens<Person, number>(
  (p) => p.age,
  (p, v) => ({ ...p, age: v })
);

const addressLens = makeLens<Person, Address>(
  (p) => p.address,
  (p, v) => ({ ...p, address: v })
);

const cityLens = makeLens<Address, string>(
  (a) => a.city,
  (a, v) => ({ ...a, city: v })
);

const person: Person = {
  name: "Alice",
  age: 30,
  address: { street: "123 Main St", city: "Springfield" },
};

describe("Optics - Lens", () => {
  it("view extracts a field", () => {
    assert.equal(view(ageLens, person), 30);
  });

  it("set creates modified copy", () => {
    const updated = set(ageLens, person, 31);
    assert.equal(updated.age, 31);
    assert.equal(person.age, 30); // immutable
  });

  it("over applies function to field", () => {
    const older = over(ageLens, person, (a) => a + 1);
    assert.equal(older.age, 31);
  });

  it("composeLens navigates nested structures", () => {
    const personCityLens = composeLens(addressLens, cityLens);
    assert.equal(view(personCityLens, person), "Springfield");
    const moved = set(personCityLens, person, "Shelbyville");
    assert.equal(moved.address.city, "Shelbyville");
    assert.equal(moved.address.street, "123 Main St");
  });
});

describe("Optics - Prism", () => {
  type Shape = { tag: "Circle"; r: number } | { tag: "Rect"; w: number; h: number };

  const circlePrism = makePrism<Shape, number>(
    (s): s is { tag: "Circle"; r: number } & Shape => s.tag === "Circle",
    (r): Shape => ({ tag: "Circle", r }),
    (s) => (s as any).r
  );

  it("preview returns Some for matching variant", () => {
    const circle: Shape = { tag: "Circle", r: 5 };
    assert.equal(preview(circlePrism, circle), 5);
  });

  it("preview returns null for non-matching variant", () => {
    const rect: Shape = { tag: "Rect", w: 3, h: 4 };
    assert.equal(preview(circlePrism, rect), null);
  });

  it("review constructs the value", () => {
    const shape = review(circlePrism, 10);
    assert.deepEqual(shape, { tag: "Circle", r: 10 });
  });
});

describe("Optics - Traversal", () => {
  const arrTraversal = makeTraversal<number[], number>(
    (arr) => arr,
    (arr, f) => arr.map(f)
  );

  it("toList extracts all focused values", () => {
    assert.deepEqual(toList(arrTraversal, [1, 2, 3]), [1, 2, 3]);
  });

  it("traverseSet applies to all elements", () => {
    const doubled = traverseSet(arrTraversal, [1, 2, 3], (n) => n * 2);
    assert.deepEqual(doubled, [2, 4, 6]);
  });
});
