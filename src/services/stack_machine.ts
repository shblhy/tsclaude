/**
 * Stack Machine / Virtual Machine
 *
 * A simple stack-based virtual machine with:
 * - Stack operations: PUSH, POP, DUP, SWAP
 * - Arithmetic: ADD, SUB, MUL, DIV, MOD
 * - Comparison: EQ, LT, GT
 * - Control flow: JMP, JMPZ (jump if zero), JMPNZ (jump if non-zero)
 * - Variables: STORE (pop to var), LOAD (push from var)
 * - Logical: AND, OR, NOT
 *
 * Instructions are an array of { op, value? } objects.
 * The machine executes until it runs out of instructions.
 */

export enum Opcode {
  // Stack operations
  PUSH = "PUSH",       // push value onto stack
  POP = "POP",         // discard top of stack
  DUP = "DUP",         // duplicate top
  SWAP = "SWAP",       // swap top two elements
  // Arithmetic
  ADD = "ADD",
  SUB = "SUB",         // second - top (order: push a, push b -> a-b)
  MUL = "MUL",
  DIV = "DIV",
  MOD = "MOD",
  // Comparison (result: 1 or 0)
  EQ = "EQ",
  LT = "LT",
  GT = "GT",
  // Logical
  AND = "AND",
  OR = "OR",
  NOT = "NOT",
  // Control flow
  JMP = "JMP",         // unconditional jump to instruction index
  JMPZ = "JMPZ",       // jump if top == 0 (pops top)
  JMPNZ = "JMPNZ",     // jump if top != 0 (pops top)
  // Variables
  STORE = "STORE",     // pop and store in var[value]
  LOAD = "LOAD",       // push var[value] onto stack
  // Halt
  HALT = "HALT",
}

export interface Instruction {
  op: Opcode;
  value?: number;
}

export class StackMachine {
  private stack: number[] = [];
  private vars: Map<number, number> = new Map();
  private ip = 0; // instruction pointer

  execute(instructions: Instruction[]): void {
    this.ip = 0;
    const maxSteps = 100000; // prevent infinite loops
    let steps = 0;

    while (this.ip < instructions.length && steps < maxSteps) {
      steps++;
      const instr = instructions[this.ip];
      this.ip++;

      switch (instr.op) {
        case Opcode.PUSH:
          this.stack.push(instr.value!);
          break;
        case Opcode.POP:
          this.stack.pop();
          break;
        case Opcode.DUP: {
          const top = this.peek();
          this.stack.push(top);
          break;
        }
        case Opcode.SWAP: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(b);
          this.stack.push(a);
          break;
        }
        case Opcode.ADD: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(a + b);
          break;
        }
        case Opcode.SUB: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(a - b);
          break;
        }
        case Opcode.MUL: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(a * b);
          break;
        }
        case Opcode.DIV: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(Math.trunc(a / b));
          break;
        }
        case Opcode.MOD: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(a % b);
          break;
        }
        case Opcode.EQ: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(a === b ? 1 : 0);
          break;
        }
        case Opcode.LT: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(a < b ? 1 : 0);
          break;
        }
        case Opcode.GT: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(a > b ? 1 : 0);
          break;
        }
        case Opcode.AND: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(a !== 0 && b !== 0 ? 1 : 0);
          break;
        }
        case Opcode.OR: {
          const b = this.stack.pop()!;
          const a = this.stack.pop()!;
          this.stack.push(a !== 0 || b !== 0 ? 1 : 0);
          break;
        }
        case Opcode.NOT: {
          const a = this.stack.pop()!;
          this.stack.push(a === 0 ? 1 : 0);
          break;
        }
        case Opcode.JMP:
          this.ip = instr.value!;
          break;
        case Opcode.JMPZ: {
          const cond = this.stack.pop()!;
          if (cond === 0) this.ip = instr.value!;
          break;
        }
        case Opcode.JMPNZ: {
          const cond = this.stack.pop()!;
          if (cond !== 0) this.ip = instr.value!;
          break;
        }
        case Opcode.STORE: {
          const val = this.stack.pop()!;
          this.vars.set(instr.value!, val);
          break;
        }
        case Opcode.LOAD: {
          const val = this.vars.get(instr.value!) ?? 0;
          this.stack.push(val);
          break;
        }
        case Opcode.HALT:
          return;
      }
    }
  }

  peek(): number {
    if (this.stack.length === 0) throw new Error("Stack underflow");
    return this.stack[this.stack.length - 1];
  }

  getStack(): number[] {
    return [...this.stack];
  }

  getVar(index: number): number {
    return this.vars.get(index) ?? 0;
  }

  reset(): void {
    this.stack = [];
    this.vars = new Map();
    this.ip = 0;
  }
}
