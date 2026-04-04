import { strict as assert } from "assert";
import { test } from "node:test";
import { StackMachine, Opcode } from "./stack_machine.js";

test("StackMachine: push and pop", () => {
  const vm = new StackMachine();
  vm.execute([
    { op: Opcode.PUSH, value: 42 },
  ]);
  assert.equal(vm.peek(), 42);
});

test("StackMachine: arithmetic ADD", () => {
  const vm = new StackMachine();
  vm.execute([
    { op: Opcode.PUSH, value: 3 },
    { op: Opcode.PUSH, value: 4 },
    { op: Opcode.ADD },
  ]);
  assert.equal(vm.peek(), 7);
});

test("StackMachine: arithmetic SUB", () => {
  const vm = new StackMachine();
  vm.execute([
    { op: Opcode.PUSH, value: 10 },
    { op: Opcode.PUSH, value: 3 },
    { op: Opcode.SUB },
  ]);
  assert.equal(vm.peek(), 7);
});

test("StackMachine: arithmetic MUL and DIV", () => {
  const vm = new StackMachine();
  vm.execute([
    { op: Opcode.PUSH, value: 6 },
    { op: Opcode.PUSH, value: 7 },
    { op: Opcode.MUL },
  ]);
  assert.equal(vm.peek(), 42);

  const vm2 = new StackMachine();
  vm2.execute([
    { op: Opcode.PUSH, value: 42 },
    { op: Opcode.PUSH, value: 6 },
    { op: Opcode.DIV },
  ]);
  assert.equal(vm2.peek(), 7);
});

test("StackMachine: DUP duplicates top", () => {
  const vm = new StackMachine();
  vm.execute([
    { op: Opcode.PUSH, value: 5 },
    { op: Opcode.DUP },
    { op: Opcode.ADD },
  ]);
  assert.equal(vm.peek(), 10);
});

test("StackMachine: SWAP exchanges top two", () => {
  const vm = new StackMachine();
  vm.execute([
    { op: Opcode.PUSH, value: 1 },
    { op: Opcode.PUSH, value: 2 },
    { op: Opcode.SWAP },
    { op: Opcode.SUB },
  ]);
  assert.equal(vm.peek(), 1); // 2 - 1
});

test("StackMachine: JMP and conditional JMPZ", () => {
  const vm = new StackMachine();
  // Jump over a PUSH instruction
  vm.execute([
    { op: Opcode.PUSH, value: 1 },
    { op: Opcode.PUSH, value: 0 },
    { op: Opcode.JMPZ, value: 4 }, // jump to instruction 4 if top == 0
    { op: Opcode.PUSH, value: 99 }, // skipped
    { op: Opcode.PUSH, value: 42 }, // instruction 4
  ]);
  assert.equal(vm.peek(), 42);
  // stack: [1, 42] (99 was skipped)
});

test("StackMachine: store and load variables", () => {
  const vm = new StackMachine();
  vm.execute([
    { op: Opcode.PUSH, value: 100 },
    { op: Opcode.STORE, value: 0 }, // store in var[0]
    { op: Opcode.PUSH, value: 200 },
    { op: Opcode.STORE, value: 1 }, // store in var[1]
    { op: Opcode.LOAD, value: 0 },  // load var[0]
    { op: Opcode.LOAD, value: 1 },  // load var[1]
    { op: Opcode.ADD },
  ]);
  assert.equal(vm.peek(), 300);
});

test("StackMachine: compute factorial via loop", () => {
  // Compute 5! = 120
  // var[0] = n (countdown), var[1] = result
  // Instructions:
  // 0: PUSH 5
  // 1: STORE 0       (n = 5)
  // 2: PUSH 1
  // 3: STORE 1       (result = 1)
  // 4: LOAD 0        (load n) <- loop start
  // 5: JMPZ 15       (if n==0, jump to instruction 15)
  // 6: LOAD 1        (load result)
  // 7: LOAD 0        (load n)
  // 8: MUL
  // 9: STORE 1       (result = result * n)
  // 10: LOAD 0       (load n)
  // 11: PUSH 1
  // 12: SUB
  // 13: STORE 0      (n = n - 1)
  // 14: JMP 4        (jump back)
  // 15: LOAD 1       <- end, load result
  const vm = new StackMachine();
  vm.execute([
    { op: Opcode.PUSH, value: 5 },      // 0
    { op: Opcode.STORE, value: 0 },     // 1
    { op: Opcode.PUSH, value: 1 },      // 2
    { op: Opcode.STORE, value: 1 },     // 3
    { op: Opcode.LOAD, value: 0 },      // 4 loop start
    { op: Opcode.JMPZ, value: 15 },     // 5
    { op: Opcode.LOAD, value: 1 },      // 6
    { op: Opcode.LOAD, value: 0 },      // 7
    { op: Opcode.MUL },                 // 8
    { op: Opcode.STORE, value: 1 },     // 9
    { op: Opcode.LOAD, value: 0 },      // 10
    { op: Opcode.PUSH, value: 1 },      // 11
    { op: Opcode.SUB },                 // 12
    { op: Opcode.STORE, value: 0 },     // 13
    { op: Opcode.JMP, value: 4 },       // 14
    { op: Opcode.LOAD, value: 1 },      // 15
  ]);
  assert.equal(vm.peek(), 120);
});
